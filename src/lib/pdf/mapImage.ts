import type {
  MapPinProjection,
  OpinionOfValueReportData,
  ReportMapVisual,
} from '@/lib/pdf/types';

function latLngToTileFraction(lat: number, lng: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const fx = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const fy =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { fx, fy };
}

export function formatMapPrice(price: number): string {
  if (price < 1_000_000) {
    return `$${Math.round(price / 1000)}k`;
  }
  return `$${parseFloat((price / 1_000_000).toFixed(2))}M`;
}

async function fetchAsDataUri(
  url: string,
  headers?: Record<string, string>,
  timeoutMs = 6000
): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const response = await fetch(url, {
      headers,
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);

    if (!response.ok) return null;
    const arrayBuffer = await response.arrayBuffer();
    if (arrayBuffer.byteLength < 200) return null;
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    return `data:${contentType};base64,${base64}`;
  } catch {
    return null;
  }
}

function computeBearingDegrees(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLng = toRad(toLng - fromLng);
  const lat1 = toRad(fromLat);
  const lat2 = toRad(toLat);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function computeDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

async function geocodeRooftop(
  address: string
): Promise<{ lat: number; lng: number } | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?f=json&outFields=Addr_type&maxLocations=1&SingleLine=${encodeURIComponent(
      address
    )}`;
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      candidates?: Array<{
        score?: number;
        location?: { x?: number; y?: number };
        attributes?: { Addr_type?: string };
      }>;
    };
    const top = json.candidates?.[0];
    const addrType = top?.attributes?.Addr_type;
    const score = top?.score ?? 0;
    if (
      top?.location &&
      typeof top.location.x === 'number' &&
      typeof top.location.y === 'number' &&
      (addrType === 'PointAddress' || addrType === 'Subaddress' || score >= 95)
    ) {
      return { lat: top.location.y, lng: top.location.x };
    }
    return null;
  } catch {
    return null;
  }
}

async function resolveStreetViewCamera(
  address: string,
  fallbackLat: number,
  fallbackLng: number,
  apiKey: string
): Promise<{ panoId: string; heading?: number } | { location: string } | null> {
  const rooftop = (await geocodeRooftop(address)) ?? {
    lat: fallbackLat,
    lng: fallbackLng,
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const metaUrl = `https://maps.googleapis.com/maps/api/streetview/metadata?location=${rooftop.lat},${rooftop.lng}&source=outdoor&radius=60&key=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(metaUrl, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as {
        status?: string;
        pano_id?: string;
        location?: { lat?: number; lng?: number };
      };
      if (
        json.status === 'OK' &&
        json.pano_id &&
        typeof json.location?.lat === 'number' &&
        typeof json.location?.lng === 'number'
      ) {
        const dist = computeDistanceMeters(
          json.location.lat,
          json.location.lng,
          rooftop.lat,
          rooftop.lng
        );
        if (dist >= 4) {
          const heading = computeBearingDegrees(
            json.location.lat,
            json.location.lng,
            rooftop.lat,
            rooftop.lng
          );
          return { panoId: json.pano_id, heading };
        }
        return { panoId: json.pano_id };
      }
    }
  } catch {
    // Fall through to address metadata check
  }

  return { location: address };
}

async function maybeUpscaleHeroPhoto(
  sourceUrl: string,
  fallbackDataUri: string
): Promise<string> {
  // Optional RECO-safe AI super-resolution enhancement (sharpens & upscales without altering house structure)
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  if (cloudName) {
    const enhancedUrl = `https://res.cloudinary.com/${encodeURIComponent(
      cloudName
    )}/image/fetch/e_improve:outdoor,e_sharpen:80,c_scale,w_1280,f_jpg,q_92/${encodeURIComponent(
      sourceUrl
    )}`;
    const enhancedUri = await fetchAsDataUri(enhancedUrl, undefined, 8000);
    if (enhancedUri) return enhancedUri;
  }

  const replicateToken = process.env.REPLICATE_API_TOKEN?.trim();
  if (replicateToken) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 14000);
      const res = await fetch(
        'https://api.replicate.com/v1/models/nightmareai/real-esrgan/predictions',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${replicateToken}`,
            'Content-Type': 'application/json',
            Prefer: 'wait=12',
          },
          body: JSON.stringify({
            input: {
              image: sourceUrl,
              scale: 2,
              face_enhance: false,
            },
          }),
          signal: controller.signal,
          cache: 'no-store',
        }
      );
      clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as { output?: string | string[] };
        const outUrl = Array.isArray(json.output) ? json.output[0] : json.output;
        if (typeof outUrl === 'string' && outUrl.startsWith('http')) {
          const upscaledUri = await fetchAsDataUri(outUrl, undefined, 8000);
          if (upscaledUri) return upscaledUri;
        }
      }
    } catch {
      // Fallback safely to native Street View image
    }
  }

  return fallbackDataUri;
}

export async function fetchPropertyPhoto(params: {
  address: string;
  lat: number;
  lng: number;
  isHero?: boolean;
  size?: string;
}): Promise<{ dataUri: string; source: 'streetview' | 'aerial' } | null> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY?.trim();
  const isHero = Boolean(params.isHero);

  if (apiKey) {
    const cam = await resolveStreetViewCamera(
      params.address,
      params.lat,
      params.lng,
      apiKey
    );
    if (cam) {
      const size = params.size || (isHero ? '640x360' : '240x160');
      const fov = isHero ? '72' : '76';
      const pitch = isHero ? '4' : '3';
      let svUrl = `https://maps.googleapis.com/maps/api/streetview?size=${encodeURIComponent(
        size
      )}&fov=${fov}&pitch=${pitch}&source=outdoor&return_error_code=true&key=${encodeURIComponent(
        apiKey
      )}`;
      if ('panoId' in cam) {
        svUrl += `&pano=${encodeURIComponent(cam.panoId)}`;
        if (typeof cam.heading === 'number') {
          svUrl += `&heading=${cam.heading.toFixed(1)}`;
        }
      } else {
        svUrl += `&location=${encodeURIComponent(cam.location)}`;
      }
      const svUri = await fetchAsDataUri(svUrl);
      if (svUri) {
        const finalUri = isHero ? await maybeUpscaleHeroPhoto(svUrl, svUri) : svUri;
        return { dataUri: finalUri, source: 'streetview' };
      }
    }
  }

  for (const zoom of [19, 18]) {
    const pt = latLngToTileFraction(params.lat, params.lng, zoom);
    const tx = Math.floor(pt.fx);
    const ty = Math.floor(pt.fy);
    const aerialUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${tx}`;
    const aerialUri = await fetchAsDataUri(aerialUrl, {
      'User-Agent': 'JayZhouRealEstate/1.0',
    });
    if (aerialUri) {
      return { dataUri: aerialUri, source: 'aerial' };
    }
  }

  return null;
}

async function fetchGoogleStaticMap(
  data: OpinionOfValueReportData
): Promise<ReportMapVisual | null> {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY?.trim();
  if (!apiKey) return null;

  const zoom = 15;
  const mapW = 640;
  const mapH = 244;

  const params = new URLSearchParams({
    center: `${data.subject.lat},${data.subject.lng}`,
    zoom: String(zoom),
    size: `${mapW}x${mapH}`,
    scale: '2',
    maptype: 'roadmap',
    key: apiKey,
  });
  params.append('style', 'feature:poi.business|visibility:off');
  params.append('style', 'feature:transit|visibility:simplified');

  const url = `https://maps.googleapis.com/maps/api/staticmap?${params.toString()}`;
  const dataUri = await fetchAsDataUri(url);
  if (!dataUri) return null;

  const centerPt = latLngToTileFraction(data.subject.lat, data.subject.lng, zoom);
  const projectPin = (
    lat: number,
    lng: number,
    label: string,
    status: 'subject' | 'sold' | 'active',
    priceLabel?: string
  ): MapPinProjection => {
    const pt = latLngToTileFraction(lat, lng, zoom);
    const dxPx = (pt.fx - centerPt.fx) * 256;
    const dyPx = (pt.fy - centerPt.fy) * 256;
    const xPct = Math.max(6, Math.min(94, ((mapW / 2 + dxPx) / mapW) * 100));
    const yPct = Math.max(11, Math.min(89, ((mapH / 2 + dyPx) / mapH) * 100));
    return { label, priceLabel, status, xPct, yPct };
  };

  const pins: MapPinProjection[] = [
    ...data.comps.map((c) =>
      projectPin(
        c.lat,
        c.lng,
        c.label,
        c.status,
        formatMapPrice(c.soldPrice || c.listPrice)
      )
    ),
    projectPin(data.subject.lat, data.subject.lng, 'S', 'subject'),
  ];

  return {
    kind: 'static-image',
    dataUri,
    pins,
  };
}

async function fetchEsriTopoMosaicMap(
  data: OpinionOfValueReportData
): Promise<ReportMapVisual | null> {
  const zoom = 15;
  const cols = 3;
  const rows = 2;
  const tileSize = 172;
  const viewW = cols * tileSize; // 516
  const viewH = 196;

  const center = latLngToTileFraction(data.subject.lat, data.subject.lng, zoom);
  const startX = Math.floor(center.fx) - 1;
  const startY = Math.floor(center.fy - 0.5);
  const cropTop = Math.max(
    0,
    Math.min(rows * tileSize - viewH, (center.fy - startY) * tileSize - viewH / 2)
  );

  const coords: Array<[number, number]> = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      coords.push([startX + c, startY + r]);
    }
  }

  const tileResults = await Promise.all(
    coords.map(([tx, ty]) =>
      fetchAsDataUri(
        `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${zoom}/${ty}/${tx}`,
        { 'User-Agent': 'JayZhouRealEstate/1.0' }
      )
    )
  );

  if (tileResults.some((item) => !item)) {
    return null;
  }

  const projectPin = (
    lat: number,
    lng: number,
    label: string,
    status: 'subject' | 'sold' | 'active',
    priceLabel?: string
  ): MapPinProjection => {
    const pt = latLngToTileFraction(lat, lng, zoom);
    const xPx = (pt.fx - startX) * tileSize;
    const yPx = (pt.fy - startY) * tileSize - cropTop;
    const xPct = Math.max(6, Math.min(94, (xPx / viewW) * 100));
    const yPct = Math.max(11, Math.min(89, (yPx / viewH) * 100));
    return { label, priceLabel, status, xPct, yPct };
  };

  const pins: MapPinProjection[] = [
    ...data.comps.map((c) =>
      projectPin(
        c.lat,
        c.lng,
        c.label,
        c.status,
        formatMapPrice(c.soldPrice || c.listPrice)
      )
    ),
    projectPin(data.subject.lat, data.subject.lng, 'S', 'subject'),
  ];

  return {
    kind: 'tile-grid',
    cols,
    rows,
    tileSize,
    viewW,
    viewH,
    cropTop,
    tiles: tileResults as string[],
    pins,
  };
}

export async function buildMapVisual(
  data: OpinionOfValueReportData
): Promise<ReportMapVisual | undefined> {
  const googleMap = await fetchGoogleStaticMap(data);
  if (googleMap) return googleMap;

  const esriTopo = await fetchEsriTopoMosaicMap(data);
  if (esriTopo) return esriTopo;

  return undefined;
}
