import React, { useState, useEffect, useRef } from 'react';
import { useRealityCheck, formatGen } from './useRealityCheck';
import { 
  Lock, 
  Unlock, 
  FileText, 
  AlertTriangle, 
  RotateCw, 
  Scale, 
  Coins, 
  ExternalLink,
  Terminal,
  Activity,
  ShieldAlert,
  ShieldCheck,
  Search,
  Eye
} from 'lucide-react';

// Preset mock URLs for sandbox evaluation
const PRESET_EXIT_SCAM_STORE = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/stores/hype_electronics_404.txt';
const PRESET_EXIT_SCAM_REVIEW = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/reviews/hype_electronics_scam.txt';

const PRESET_COUNTERFEIT_STORE = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/stores/leather_jacket_advert.txt';
const PRESET_COUNTERFEIT_REVIEW = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/reviews/leather_jacket_counterfeit.txt';

const PRESET_SAFE_STORE = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/stores/canvas_shoes_advert.txt';
const PRESET_SAFE_REVIEW = 'https://raw.githubusercontent.com/genlayer/reality-presets/main/reviews/canvas_shoes_delay_review.txt';

export default function App() {
  const {
    address,
    escrows,
    contractBalance,
    loading,
    error,
    txHash,
    txStatus,
    connectWallet,
    fetchEscrowsState,
    createEscrow,
    releaseEscrow,
    openDispute,
    contractAddress
  } = useRealityCheck();

  // Selected escrow for the Forensic scan panel
  const [selectedEscrowId, setSelectedEscrowId] = useState(null);

  // Form states
  const [sellerAddressInput, setSellerAddressInput] = useState('');
  const [depositInput, setDepositInput] = useState('5.0');
  
  const [storeUrlInput, setStoreUrlInput] = useState('');
  const [reviewUrlInput, setReviewUrlInput] = useState('');

  // Diagnostic log system
  const [consoleLogs, setConsoleLogs] = useState([]);
  const [typedAnalysis, setTypedAnalysis] = useState('');
  const analysisTimerRef = useRef(null);

  const addConsoleLog = (msg) => {
    const time = new Date().toLocaleTimeString();
    setConsoleLogs((prev) => [{ time, msg }, ...prev]);
  };

  // Diagnostic logs on initialization
  useEffect(() => {
    addConsoleLog('REALITYCHECK ESCROW FORENSICS CORE ONLINE.');
    addConsoleLog('Anti-Scam Consensus Nodes: ENFORCING.');
    if (contractAddress && contractAddress !== '0x0000000000000000000000000000000000000000') {
      addConsoleLog(`Linked smart contract: ${contractAddress}`);
    } else {
      addConsoleLog('Waiting for contract deployment. Check environment settings.');
    }
  }, [contractAddress]);

  useEffect(() => {
    if (address) {
      addConsoleLog(`Agent wallet authenticated: ${address}`);
    }
  }, [address]);

  useEffect(() => {
    if (txStatus) {
      addConsoleLog(`[VM STATUS] ${txStatus}`);
    }
    if (error) {
      addConsoleLog(`[VM WARNING] ERROR DECREED: ${error}`);
    }
  }, [txStatus, error]);

  // Set initial selected escrow
  useEffect(() => {
    if (escrows.length > 0 && selectedEscrowId === null) {
      setSelectedEscrowId(escrows[0].id);
    }
  }, [escrows, selectedEscrowId]);

  const activeEscrow = escrows.find((e) => Number(e.id) === Number(selectedEscrowId));

  // Typewriter effect for forensic QA report
  useEffect(() => {
    if (analysisTimerRef.current) {
      clearInterval(analysisTimerRef.current);
    }
    setTypedAnalysis('');

    if (activeEscrow && activeEscrow.qa_analysis) {
      const fullText = activeEscrow.qa_analysis;
      let currentIndex = 0;
      
      analysisTimerRef.current = setInterval(() => {
        if (currentIndex < fullText.length) {
          setTypedAnalysis((prev) => prev + fullText[currentIndex]);
          currentIndex++;
        } else {
          clearInterval(analysisTimerRef.current);
        }
      }, 8);
    }

    return () => {
      if (analysisTimerRef.current) {
        clearInterval(analysisTimerRef.current);
      }
    };
  }, [selectedEscrowId, activeEscrow?.qa_analysis]);

  // Load sandbox presets
  const loadPreset = (type) => {
    if (type === 'exit_scam') {
      setStoreUrlInput(PRESET_EXIT_SCAM_STORE);
      setReviewUrlInput(PRESET_EXIT_SCAM_REVIEW);
      addConsoleLog('Loaded exit-scam template (Deleted storefront + 404 rug pull).');
    } else if (type === 'counterfeit') {
      setStoreUrlInput(PRESET_COUNTERFEIT_STORE);
      setReviewUrlInput(PRESET_COUNTERFEIT_REVIEW);
      addConsoleLog('Loaded counterfeit template (Promised leather vs cheap vinyl review).');
    } else {
      setStoreUrlInput(PRESET_SAFE_STORE);
      setReviewUrlInput(PRESET_SAFE_REVIEW);
      addConsoleLog('Loaded clean template (Canvas shoes received, minor delivery delay complain).');
    }
  };

  const handleCreateEscrow = async (e) => {
    e.preventDefault();
    if (!address) {
      addConsoleLog('Authentication required. Click "Connect Wallet" first.');
      return;
    }
    if (!sellerAddressInput || !depositInput) {
      addConsoleLog('Please input seller address and deposit value.');
      return;
    }
    try {
      addConsoleLog(`Locking ${depositInput} GEN in Escrow for Seller ${sellerAddressInput}...`);
      await createEscrow(sellerAddressInput, depositInput);
      addConsoleLog('Escrow created successfully on GenLayer Ledger.');
      setSellerAddressInput('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleReleaseEscrow = async (eid) => {
    try {
      addConsoleLog(`Initiating manual payout release for Escrow #${eid}...`);
      await releaseEscrow(eid);
      addConsoleLog(`Escrow #${eid} manually resolved. Payout released to seller.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenDispute = async (e) => {
    e.preventDefault();
    if (!activeEscrow) return;
    if (!storeUrlInput || !reviewUrlInput) {
      addConsoleLog('Both Expectation Store URL and Reality Review URL are required to dispute.');
      return;
    }
    try {
      addConsoleLog(`Opening dispute for Escrow #${activeEscrow.id}...`);
      await openDispute(activeEscrow.id, storeUrlInput, reviewUrlInput);
      addConsoleLog(`AI Consensus finalized for Escrow #${activeEscrow.id}.`);
      setStoreUrlInput('');
      setReviewUrlInput('');
    } catch (err) {
      console.error(err);
    }
  };

  const truncateAddr = (addr) => {
    if (!addr) return '0x0';
    return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'ACTIVE': 
        return <span className="status-tag tag-active">Active Escrow</span>;
      case 'DISPUTED': 
        return <span className="status-tag tag-disputed">Disputed</span>;
      case 'RELEASED': 
        return <span className="status-tag tag-released">Payout Released</span>;
      case 'REFUNDED': 
        return <span className="status-tag tag-refunded">Refunded (Scam)</span>;
      case 'FAILED': 
        return <span className="status-tag tag-failed">Consensus Error</span>;
      default: 
        return <span className="status-tag">{status}</span>;
    }
  };

  return (
    <div className="min-h-screen flex flex-col pb-8">
      {/* Header */}
      <header className="border-b border-[rgba(255,123,0,0.15)] bg-[#0c0c10]/95 backdrop-blur-md sticky top-0 z-50 py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            {/* Pulsing Cyber Scanner Crosshair Icon */}
            <div className="relative w-8 h-8 flex items-center justify-center border border-[var(--accent-orange)] rounded-sm">
              <div className="absolute inset-0 border border-dashed border-[var(--accent-orange)] opacity-40 animate-spin"></div>
              <Activity className="text-[var(--accent-orange)] animate-pulse" size={16} />
            </div>
            <div>
              <h1 className="text-xl font-black text-white uppercase tracking-widest flex items-center gap-2">
                RealityCheck <span className="text-[var(--accent-orange)]">Escrow</span>
              </h1>
              <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-wider font-mono">
                E-Commerce Anti-Scam Protocol • GenLayer AI Consensus
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="text-right">
              <span className="text-[10px] text-[var(--text-muted)] block uppercase font-mono">Escrow Vaults</span>
              <span className="font-header text-[var(--accent-orange)] font-bold text-lg">
                {formatGen(contractBalance)} <span className="text-xs text-[var(--text-light)]">GEN</span>
              </span>
            </div>
            
            {address ? (
              <div className="bg-[#121217] border border-[var(--color-border)] px-4 py-2 rounded-sm flex items-center gap-2">
                <div className="blink-dot safe"></div>
                <span className="text-xs font-mono text-[var(--text-light)]">{truncateAddr(address)}</span>
              </div>
            ) : (
              <button onClick={connectWallet} className="btn-cyber-primary px-4 py-2 text-xs">
                Connect Wallet
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 flex-grow w-full">
        
        {/* Left column (5 cols) - Setup & Presets */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Create Escrow */}
          <div className="cyber-panel p-5">
            <h2 className="text-sm font-bold mb-4 uppercase flex items-center gap-2 text-[var(--accent-orange)]">
              <Lock size={16} /> Lock Payment in Escrow
            </h2>
            <form onSubmit={handleCreateEscrow} className="flex flex-col gap-4">
              <div>
                <label>Seller Address (Payout Destination)</label>
                <input 
                  type="text" 
                  value={sellerAddressInput} 
                  onChange={(e) => setSellerAddressInput(e.target.value)} 
                  placeholder="0x..." 
                  required
                />
              </div>
              
              <div>
                <label>Locked Collateral Amount (GEN)</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={depositInput} 
                    onChange={(e) => setDepositInput(e.target.value)} 
                    placeholder="10.0" 
                    required
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-[var(--accent-orange)] font-bold">GEN</span>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading || !address} 
                className="btn-cyber-primary w-full py-3 mt-2 text-sm"
              >
                {loading ? <RotateCw size={16} className="animate-spin" /> : 'Deploy Locked Escrow'}
              </button>
            </form>
          </div>

          {/* Sandbox presets */}
          <div className="cyber-panel p-5">
            <h2 className="text-sm font-bold mb-3 uppercase flex items-center gap-2 text-[var(--accent-orange)]">
              <Scale size={16} /> Forensic Presets (Sandbox)
            </h2>
            <p className="text-[11px] text-[var(--text-muted)] mb-4">
              Select an expectation/reality dispute profile to test on-chain AI comparisons:
            </p>
            <div className="flex flex-col gap-3">
              <div onClick={() => loadPreset('exit_scam')} className="preset-card">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-[var(--accent-yellow)] uppercase">exit rug pull</span>
                  <span className="text-[9px] text-[var(--scam-red)] uppercase font-bold">REFUND (SCAM)</span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)]">
                  Store page fails to load (404/deleted) + buyer forum post complaining of non-delivery exit scam.
                </p>
              </div>

              <div onClick={() => loadPreset('counterfeit')} className="preset-card">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-[var(--accent-yellow)] uppercase">Counterfeit Goods</span>
                  <span className="text-[9px] text-[var(--scam-red)] uppercase font-bold">REFUND (SCAM)</span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)]">
                  Store claims genuine Italian full-grain leather + review confirms cheap PU polyester plastic receipt.
                </p>
              </div>

              <div onClick={() => loadPreset('legit')} className="preset-card">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-[var(--accent-yellow)] uppercase">Legitimate Product</span>
                  <span className="text-[9px] text-[var(--safe-green)] uppercase font-bold">RELEASE (SAFE)</span>
                </div>
                <p className="text-[10px] text-[var(--text-muted)]">
                  Canvas shoes advertised vs buyer complaining about delay, but shoes are correct.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right column (7 cols) - Dispute & Forensics Panel */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Active Escrows Registry */}
          <div className="cyber-panel p-5 flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-sm font-bold uppercase text-[var(--accent-orange)] flex items-center gap-2">
                <Coins size={16} /> Escrow Registry
              </h2>
              <button 
                onClick={fetchEscrowsState} 
                disabled={loading || !contractAddress}
                className="btn-cyber-secondary py-1 px-3 text-[10px] flex items-center gap-1.5"
              >
                <RotateCw size={10} className={loading ? 'animate-spin' : ''} /> Refresh Ledger
              </button>
            </div>

            {escrows.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-[var(--color-border)] rounded-sm">
                <p className="text-xs text-[var(--text-muted)] italic">No Escrows Deployed</p>
                <p className="text-[10px] text-[var(--text-muted)] mt-1">Authenticate wallet and deploy an escrow on the left.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-[220px] overflow-y-auto pr-1">
                {escrows.map((e) => (
                  <div 
                    key={e.id}
                    onClick={() => setSelectedEscrowId(e.id)}
                    className={`p-3 border rounded-sm cursor-pointer docket-row ${
                      Number(selectedEscrowId) === Number(e.id) ? 'active-row' : ''
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="font-header text-xs text-[var(--text-light)]">Vault ID #{e.id}</span>
                      {getStatusBadge(e.status)}
                    </div>
                    <div className="flex justify-between text-[10px] text-[var(--text-muted)] font-mono">
                      <span>Buyer: {truncateAddr(e.buyer)}</span>
                      <span>Seller: {truncateAddr(e.seller)}</span>
                      <span className="text-[var(--accent-orange)] font-bold">{formatGen(e.amount)} GEN</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected Escrow Workspace */}
            {activeEscrow && (
              <div className="mt-5 border-t border-[rgba(255,123,0,0.15)] pt-5 flex flex-col gap-4">
                
                {/* Details Banner */}
                <div className="flex justify-between items-center text-xs">
                  <div>
                    <h3 className="font-header text-xs text-white uppercase">Inspection workspace: ID #{activeEscrow.id}</h3>
                    <span className="text-[9px] text-[var(--text-muted)] font-mono block mt-0.5">Seller Address: {activeEscrow.seller}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] text-[var(--text-muted)] block font-mono">Vault Payout</span>
                    <span className="font-header text-sm text-[var(--accent-orange)] font-bold">{formatGen(activeEscrow.amount)} GEN</span>
                  </div>
                </div>

                {/* Dispute Trigger & Forensics form */}
                {activeEscrow.status === 'ACTIVE' && (
                  <div className="bg-[#121217] border border-[rgba(255,123,0,0.1)] p-4 rounded-sm">
                    <h4 className="text-xs text-[var(--accent-orange)] uppercase font-bold mb-3 flex items-center gap-1.5">
                      <ShieldAlert size={14} /> Open Dispute / Submit Forensic URLs
                    </h4>
                    
                    <form onSubmit={handleOpenDispute} className="flex flex-col gap-3">
                      <div>
                        <label>Store URL (Expectation product claims)</label>
                        <input 
                          type="url" 
                          value={storeUrlInput} 
                          onChange={(e) => setStoreUrlInput(e.target.value)} 
                          placeholder="https://scammer-store.com/premium-leather-jacket"
                          required
                        />
                      </div>
                      
                      <div>
                        <label>Review URL (Reality product complaints)</label>
                        <input 
                          type="url" 
                          value={reviewUrlInput} 
                          onChange={(e) => setReviewUrlInput(e.target.value)} 
                          placeholder="https://reddit.com/r/dropshipping/comments/hype_scam"
                          required
                        />
                      </div>

                      <div className="flex gap-3 mt-1.5">
                        <button 
                          type="submit" 
                          disabled={loading || address !== activeEscrow.buyer.toLowerCase()}
                          className="btn-cyber-danger flex-grow py-2 text-xs"
                          title={address !== activeEscrow.buyer ? "Only designated buyer can open dispute" : ""}
                        >
                          Trigger AI Forensic Scan
                        </button>
                        
                        <button 
                          type="button"
                          onClick={() => handleReleaseEscrow(activeEscrow.id)}
                          disabled={loading || address !== activeEscrow.buyer.toLowerCase()}
                          className="btn-cyber-secondary py-2 px-4 text-xs font-bold"
                          title="Buyer approves product, releases payments to seller"
                        >
                          Release Payout
                        </button>
                      </div>
                      
                      {address !== activeEscrow.buyer.toLowerCase() && (
                        <p className="text-[9px] text-[var(--accent-yellow)] flex items-center gap-1">
                          <AlertTriangle size={10} /> Authorized address is not the escrow buyer ({truncateAddr(activeEscrow.buyer)})
                        </p>
                      )}
                    </form>
                  </div>
                )}

                {/* Dispute Evaluation / Pending consensus */}
                {activeEscrow.status === 'DISPUTED' && (
                  <div className="bg-[#121217] border border-[var(--accent-orange)] p-4 rounded-sm flex flex-col items-center gap-3 text-center relative overflow-hidden">
                    <div className="hex-loader"></div>
                    <div className="z-10">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">AI Forensic Consensus in Progress</h4>
                      <p className="text-[10px] text-[var(--text-muted)] mt-1">
                        Consensus nodes are rendering store expectation URLs and reality review URLs, executing LLM evaluation.
                      </p>
                      <div className="flex justify-center gap-4 mt-2 font-mono text-[9px] text-[var(--accent-orange)]">
                        {activeEscrow.store_url && (
                          <a href={activeEscrow.store_url} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
                            Store Page <ExternalLink size={8} />
                          </a>
                        )}
                        {activeEscrow.review_url && (
                          <a href={activeEscrow.review_url} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
                            Review page <ExternalLink size={8} />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Completed Scan Report */}
                {(activeEscrow.status === 'REFUNDED' || activeEscrow.status === 'RELEASED' || activeEscrow.status === 'FAILED') && (
                  <div className="flex flex-col gap-4 mt-1">
                    
                    {/* Visual Comparison Split Screen */}
                    <div className="split-viewer">
                      
                      {/* Store expectation */}
                      <div className="viewer-pane">
                        <div className="crosshair-corner ch-tl"></div>
                        <div className="crosshair-corner ch-tr"></div>
                        <div className="crosshair-corner ch-bl"></div>
                        <div className="crosshair-corner ch-br"></div>
                        
                        {activeEscrow.status === 'REFUNDED' && <div className="scanning-bar bar-scam"></div>}
                        {activeEscrow.status === 'RELEASED' && <div className="scanning-bar bar-safe"></div>}

                        <div className="pane-title">
                          <span>[ EXPECTATION STORE ]</span>
                          <Eye size={12} className="text-[var(--text-muted)]" />
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] font-mono max-h-[140px] overflow-y-auto pr-1">
                          <p className="text-[var(--accent-yellow)] mb-2 font-bold truncate">URL: {activeEscrow.store_url}</p>
                          <p className="italic">
                            "Analyzing product landing page, checking product descriptions, materials claims, and storefront legitimacy benchmarks..."
                          </p>
                          {activeEscrow.status === 'REFUNDED' && (
                            <p className="mt-3 text-[var(--scam-red)] font-bold">
                              {activeEscrow.store_url.includes('404') 
                                ? '🚩 SITE SHUTDOWN / EXIT RUG: STORE DELETED (404 ERROR DETECTED)' 
                                : '🚩 SPECIFICATION MISREPRESENTATION FLAGGED'}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Review reality */}
                      <div className="viewer-pane">
                        <div className="crosshair-corner ch-tl"></div>
                        <div className="crosshair-corner ch-tr"></div>
                        <div className="crosshair-corner ch-bl"></div>
                        <div className="crosshair-corner ch-br"></div>

                        {activeEscrow.status === 'REFUNDED' && <div className="scanning-bar bar-scam"></div>}
                        {activeEscrow.status === 'RELEASED' && <div className="scanning-bar bar-safe"></div>}

                        <div className="pane-title">
                          <span>[ REALITY REVIEW ]</span>
                          <Search size={12} className="text-[var(--text-muted)]" />
                        </div>
                        <div className="text-[10px] text-[var(--text-muted)] font-mono max-h-[140px] overflow-y-auto pr-1">
                          <p className="text-[var(--accent-yellow)] mb-2 font-bold truncate">URL: {activeEscrow.review_url}</p>
                          <p className="italic">
                            "Scraped complaints data, Reddit/forum threads, checking received goods photos documentation references..."
                          </p>
                          {activeEscrow.status === 'REFUNDED' && (
                            <p className="mt-3 text-[var(--scam-red)] font-bold">
                              🚩 EVIDENCE CORROBORATED: Buyer received item differing drastically from expectation or no delivery.
                            </p>
                          )}
                        </div>

                        {/* Stamp overlay */}
                        {activeEscrow.status === 'REFUNDED' && (
                          <div className="evidence-stamp stamp-scam">[ SCAM DETECTED ]</div>
                        )}
                        {activeEscrow.status === 'RELEASED' && (
                          <div className="evidence-stamp stamp-safe">[ PRODUCT SAFE ]</div>
                        )}
                      </div>
                    </div>

                    {/* Bullshit Meter & Diagnostic report */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                      
                      {/* Bullshit Meter */}
                      <div className="md:col-span-1 bullshit-meter-container">
                        <div 
                          className="gauge-wrapper" 
                          style={{ '--score-val': activeEscrow.discrepancy_score }}
                        >
                          <div className="gauge-body"></div>
                          <div className={`gauge-fill ${activeEscrow.status === 'REFUNDED' ? 'scam' : 'safe'}`}></div>
                          <div className="gauge-center-text">
                            <div className="gauge-number">{activeEscrow.discrepancy_score}%</div>
                            <div className="gauge-label">BULLSHIT METER</div>
                          </div>
                        </div>
                      </div>

                      {/* Diagnostic Log */}
                      <div className="md:col-span-2 cyber-panel p-4 bg-[#050508] border-black">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-[10px] text-[var(--accent-orange)] font-bold uppercase tracking-widest flex items-center gap-1.5">
                            <Terminal size={12} /> Forensic Diagnostic Report
                          </span>
                          <span className="text-[9px] text-[var(--text-muted)] font-mono">Consensus Nodes: 100% AGREE</span>
                        </div>
                        <div className="text-[11px] font-mono text-[var(--text-muted)] max-h-[80px] overflow-y-auto leading-relaxed">
                          <p className="text-white whitespace-pre-wrap">{typedAnalysis || activeEscrow.qa_analysis}</p>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Audit Logs terminal */}
          <div className="cyber-panel p-4 bg-[#050508] border-black flex flex-col font-mono text-[10px] max-h-[140px]">
            <h3 className="text-[11px] text-[var(--accent-orange)] border-b border-[rgba(255,123,0,0.1)] pb-1.5 mb-2 uppercase font-bold tracking-widest flex items-center gap-1.5">
              <Activity size={12} /> Core Scanner Logs
            </h3>
            <div className="flex-grow overflow-y-auto flex flex-col-reverse gap-1 pr-1">
              {consoleLogs.map((log, idx) => (
                <div key={idx} className="terminal-line">
                  <span className="terminal-time">[{log.time}]</span>
                  <span className="terminal-text">{log.msg}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[rgba(255,123,0,0.1)] bg-[#050508] py-4 text-center mt-auto text-[10px] text-[var(--text-muted)]">
        <p className="font-mono">RealityCheck Escrow • GenLayer Studios Decentralized Application Integration</p>
      </footer>
    </div>
  );
}
