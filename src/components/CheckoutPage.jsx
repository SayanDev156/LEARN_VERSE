import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';
import TopNav from './TopNav';

function CheckoutPage() {
  const [plan, setPlan] = useState('Plus');
  const [email, setEmail] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [form, setForm] = useState({ cardNo: '', expiry: '', cvv: '', name: '' });
  
  // Checkout statuses
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    // Read plan from query parameters
    const params = new URLSearchParams(window.location.search);
    const selectedPlan = params.get('plan') || 'Plus';
    setPlan(selectedPlan === 'Pro' ? 'Pro' : 'Plus');

    if (typeof window !== 'undefined') {
      const authEmail = window.localStorage.getItem('authEmail');
      setEmail(authEmail || '');
      setIsLoggedIn(!!authEmail);
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setErrorMsg('You must be signed in to upgrade your subscription.');
      return;
    }

    setErrorMsg('');
    setIsProcessing(true);
    
    // Simulate transaction delay step-by-step
    setProcessStep('Verifying card parameters...');
    await new Promise(r => setTimeout(r, 800));
    
    setProcessStep('Establishing secure handshake with mock gateway...');
    await new Promise(r => setTimeout(r, 800));
    
    setProcessStep('Validating transaction credits (INR conversion)...');
    await new Promise(r => setTimeout(r, 900));

    // Converted charge values: Plus is INR 20, Pro is INR 50
    const inrAmount = plan === 'Pro' ? 50.0 : 20.0;
    const usdAmount = plan === 'Pro' ? 50.0 : 20.0;
    const transactionId = `HEXA-PAY-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    try {
      // Call backend to log the payment and subscription upgrade
      const data = await apiRequest('/api/premium/subscribe', {
        method: 'POST',
        body: JSON.stringify({
          email: email,
          tier: plan,
          amount_usd: usdAmount,
          amount_inr: inrAmount,
          transaction_id: transactionId
        })
      });

      // Update local storage tier parameter
      window.localStorage.setItem('authTier', plan);

      setReceipt({
        plan: plan,
        usd: usdAmount,
        inr: inrAmount,
        txnId: data.transaction_id || transactionId,
        date: new Date().toLocaleDateString(),
        email: email
      });
      setIsSuccess(true);
    } catch (err) {
      setErrorMsg(err.message || 'Payment processing failed in SQLite. Please try again.');
    } finally {
      setIsProcessing(false);
      setProcessStep('');
    }
  };

  const displayPrice = plan === 'Pro' ? '$50' : '$20';
  const chargedInr = plan === 'Pro' ? '₹50' : '₹20';

  if (!isLoggedIn) {
    return (
      <div className="checkout-page-shell">
        <TopNav active="premium" />
        <main className="checkout-main animated-card text-center" style={{ padding: '80px 20px' }}>
          <div className="card" style={{ maxWidth: '500px', margin: '0 auto', padding: '30px' }}>
            <span style={{ fontSize: '3rem' }}>🔒</span>
            <h2>Sign In Required</h2>
            <p className="helper-text" style={{ margin: '14px 0 24px' }}>
              You must be signed in to purchase a premium subscription plan. Please sign in or create an account to proceed.
            </p>
            <a href="/login.html" className="button-link">Sign In / Register</a>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="checkout-page-shell">
      <TopNav active="premium" />

      <main className="checkout-main animated-card">
        {!isSuccess ? (
          <div className="checkout-container">
            {/* Purchase Details Side */}
            <section className="checkout-summary-panel card">
              <span className="secure-badge">🛡️ Secure Payment Checkout</span>
              <h2>Order Summary</h2>
              <div className="plan-summary-box">
                <div className="summary-row">
                  <strong>LearnVerse {plan} Subscription</strong>
                  <span className="summary-price">{displayPrice} USD</span>
                </div>
                <p className="helper-text">Full access to advanced AIRoadmaps, Quiz players, and PDF Certificates.</p>
                <div className="section-divider" />
                <div className="summary-row conversion-highlight">
                  <div>
                    <strong>Simulated Charge (INR Conversion)</strong>
                    <small style={{ display: 'block', color: 'var(--muted)', marginTop: '2px' }}>
                      Pricing displays in USD but charges in INR as requested.
                    </small>
                  </div>
                  <strong className="inr-price">{chargedInr} INR</strong>
                </div>
              </div>
              
              <div className="checkout-security-notice card">
                <strong>⚠️ Developer Test Portal</strong>
                <p>
                  This checkout executes in developer sandbox mode. Use fake cards/digits. Do not type real credit or banking information.
                </p>
              </div>
            </section>

            {/* Simulated Payment Form Side */}
            <section className="checkout-form-panel card">
              <h3>Enter Payment Credentials</h3>
              
              {errorMsg && <div className="status-error feedback-alert">{errorMsg}</div>}

              {isProcessing ? (
                <div className="checkout-processing-overlay text-center stack">
                  <span className="spinner" style={{ fontSize: '3rem' }}>⚡</span>
                  <h4>Processing Payment</h4>
                  <p className="processing-step">{processStep}</p>
                </div>
              ) : (
                <form onSubmit={handlePaySubmit} className="auth-form stack">
                  <div className="form-group">
                    <label htmlFor="cardholder-name">Cardholder Name</label>
                    <input 
                      id="cardholder-name"
                      name="name" 
                      value={form.name} 
                      onChange={handleChange} 
                      placeholder="Jane Doe" 
                      required 
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="card-number">Card Number</label>
                    <input 
                      id="card-number"
                      name="cardNo" 
                      value={form.cardNo} 
                      onChange={handleChange} 
                      placeholder="4111 2222 3333 4444" 
                      required 
                    />
                  </div>

                  <div className="grid-2">
                    <div className="form-group">
                      <label htmlFor="expiry-date">Expiry Date</label>
                      <input 
                        id="expiry-date"
                        name="expiry" 
                        value={form.expiry} 
                        onChange={handleChange} 
                        placeholder="MM/YY" 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="cvv-number">CVV</label>
                      <input 
                        id="cvv-number"
                        name="cvv" 
                        type="password"
                        value={form.cvv} 
                        onChange={handleChange} 
                        placeholder="•••" 
                        maxLength="4"
                        required 
                      />
                    </div>
                  </div>

                  <button type="submit" className="button-link form-button">
                    Simulate Payment ({chargedInr} INR)
                  </button>
                </form>
              )}
            </section>
          </div>
        ) : (
          /* Successful Receipt View */
          <div className="checkout-success-panel card text-center animated-card" style={{ maxWidth: '600px', margin: '40px auto', padding: '40px 30px' }}>
            <span className="receipt-success-icon" style={{ fontSize: '4rem' }}>✅</span>
            <h2 className="success-text">Payment Successful!</h2>
            <p className="helper-text">Your premium subscription is now active.</p>

            <div className="receipt-box card stack text-left" style={{ margin: '24px 0', padding: '20px', background: 'rgba(148, 163, 184, 0.05)' }}>
              <h4>LearnVerse Learning Studio</h4>
              <div className="section-divider" style={{ margin: '8px 0' }} />
              <div className="summary-row">
                <span>Plan Tier:</span>
                <strong>{receipt.plan} Subscription</strong>
              </div>
              <div className="summary-row">
                <span>Display USD Price:</span>
                <strong>${receipt.usd} USD</strong>
              </div>
              <div className="summary-row">
                <span>Charged INR Amount:</span>
                <strong>₹{receipt.inr} INR</strong>
              </div>
              <div className="summary-row">
                <span>Transaction ID:</span>
                <strong className="code-text">{receipt.txnId}</strong>
              </div>
              <div className="summary-row">
                <span>Transaction Date:</span>
                <strong>{receipt.date}</strong>
              </div>
              <div className="summary-row">
                <span>Registered Email:</span>
                <strong>{receipt.email}</strong>
              </div>
            </div>

            <div className="receipt-actions">
              <a href="/dashboard.html" className="button-link">Return to Dashboard</a>
              <button type="button" className="button-link secondary" onClick={() => window.print()}>Print Receipt</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default CheckoutPage;
