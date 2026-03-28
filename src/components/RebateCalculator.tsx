"use client";

import React, { useState } from 'react';

export default function RebateCalculator() {
  const [agreedPrice, setAgreedPrice] = useState<number | ''>('');
  const [purchaseDate, setPurchaseDate] = useState<string>('');
  const [isPrimary, setIsPrimary] = useState<boolean>(true);
  const [isFTHB, setIsFTHB] = useState<boolean>(true);

  const [results, setResults] = useState<{
    netPrice: number;
    gstRefund: number;
    pstRefund: number;
    totalRebate: number;
    finalEffectivePrice: number;
  } | null>(null);

  const calculateRebate = () => {
    if (!agreedPrice || !purchaseDate) {
      alert("Please enter a valid sale price and date.");
      return;
    }

    const price = Number(agreedPrice);
    const netPrice = (price + 24000) / 1.13;
    let gstRefund = 0;
    let pstRefund = 0;

    // GST Refund
    if (isFTHB && isPrimary && purchaseDate >= "2025-03-20") {
      if (netPrice <= 1000000) {
        gstRefund = netPrice * 0.05;
        if (gstRefund > 50000) gstRefund = 50000;
      } else if (netPrice < 1500000) {
        gstRefund = ((1500000 - netPrice) / 500000) * 50000;
      }
    }

    // PST Refund
    let expandedPstEligible = false;
    if (purchaseDate >= "2026-04-01") {
      expandedPstEligible = true;
    } else if (purchaseDate >= "2025-03-20" && isFTHB && isPrimary) {
      expandedPstEligible = true;
    }

    if (expandedPstEligible) {
      let grossPst = netPrice * 0.08;
      let pstCap = 130000;
      if (netPrice > 1500000 && netPrice <= 1850000) {
        pstCap = 130000 - ((netPrice - 1500000) * (130000 - 24000) / (1850000 - 1500000));
      } else if (netPrice > 1850000) {
        pstCap = 24000;
      }
      if (grossPst > pstCap) grossPst = pstCap;
      pstRefund = grossPst - 24000;
    } else {
      if (isPrimary) {
        pstRefund = 0;
      } else {
        pstRefund = -24000;
      }
    }

    const totalRebate = gstRefund + pstRefund;
    const finalEffectivePrice = price - totalRebate;

    setResults({
      netPrice,
      gstRefund,
      pstRefund,
      totalRebate,
      finalEffectivePrice
    });
  };

  const formatter = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto', padding: '30px', background: 'white', borderRadius: '10px', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', fontFamily: 'system-ui, sans-serif' }}>
      <h2 style={{ textAlign: 'center', color: '#2c3e50', marginTop: 0 }}>HST Rebate Calculator</h2>
      
      <div style={{ marginBottom: '15px' }}>
        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Agreed Sale Price ($)</label>
        <input type="number" value={agreedPrice} onChange={e => setAgreedPrice(e.target.value ? Number(e.target.value) : '')} placeholder="e.g., 800000" style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box' }} />
        <div style={{ color: '#c0392b', fontSize: '14px', marginTop: '5px' }}>Assumes price includes 13% HST minus $24k builder PST deduction.</div>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Date of Purchase</label>
        <input type="date" value={purchaseDate} onChange={e => setPurchaseDate(e.target.value)} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box' }} />
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Property Usage</label>
        <select value={isPrimary ? 'primary' : 'investment'} onChange={e => setIsPrimary(e.target.value === 'primary')} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box' }}>
          <option value="primary">Primary Residence</option>
          <option value="investment">Investment (Rental)</option>
        </select>
      </div>

      <div style={{ marginBottom: '15px' }}>
        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Buyer Type</label>
        <select value={isFTHB ? 'yes' : 'no'} onChange={e => setIsFTHB(e.target.value === 'yes')} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '5px', boxSizing: 'border-box' }}>
          <option value="yes">First-Time Home Buyer</option>
          <option value="no">Upgrader / Investor (Not First-Time)</option>
        </select>
      </div>

      <button onClick={calculateRebate} style={{ width: '100%', padding: '12px', background: '#3498db', color: 'white', border: 'none', borderRadius: '5px', fontSize: '18px', cursor: 'pointer', marginTop: '10px' }}>
        Calculate Final Price
      </button>

      {results && (
        <div style={{ marginTop: '25px', padding: '20px', backgroundColor: '#e8f4f8', borderRadius: '5px' }}>
          <h3 style={{ marginTop: 0, color: '#2980b9' }}>Calculation Results</h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>Net Price (Bare Price):</span> <span>{formatter.format(results.netPrice)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>GST Refund (Federal):</span> <span>{formatter.format(results.gstRefund)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>PST Refund (Ontario):</span> 
            <span style={{ color: results.pstRefund < 0 ? '#c0392b' : '#333' }}>
              {results.pstRefund < 0 ? `- ${formatter.format(Math.abs(results.pstRefund))} (Owed)` : formatter.format(results.pstRefund)}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
            <span>Total Cash Rebate:</span> <span>{formatter.format(results.totalRebate)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', paddingTop: '10px', borderTop: '2px solid #bdc3c7', fontWeight: 'bold', fontSize: '18px', color: '#27ae60' }}>
            <span>Effective Final Price:</span> <span>{formatter.format(results.finalEffectivePrice)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
