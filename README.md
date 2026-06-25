# RealityCheck Escrow — E-Commerce Anti-Scam Protocol

**RealityCheck Escrow** is a decentralized e-commerce escrow smart contract built on GenLayer that protects buyers from "Expectation vs Reality" scams (such as misleading dropshipping, counterfeit items, or fake storefronts). 

The buyer locks their funds in the contract. If the received product is fake or differs drastically from what was promised, the buyer submits the original store advertisement URL and a link to their public complaint/review (e.g., a Reddit post, blog post, or forum thread). The AI compares both pages via GenLayer's non-deterministic scraping engine and returns a consensus-validated verdict to automatically refund the buyer or release the funds to the seller.

---

## ⚡ The GenLayer Edge: Why RealityCheck Escrow DIES without GenLayer

On traditional blockchains (Ethereum, Solana, etc.), smart contracts are fully deterministic and isolated from the outside world. This makes RealityCheck Escrow **impossible** to build because:
1. **No External Scraped Data**: Traditional contracts cannot access web pages or scrape dynamic storefronts and forum pages directly.
2. **Oracle Centralization**: Relying on standard web-scraping oracles introduces a single point of failure and centralized manipulation.
3. **No Native AI Processing**: Evaluating "Expectation vs Reality" requires qualitative, natural language analysis (e.g., comparing material specifications, advertised photos, and buyer-submitted evidence). Traditional chains cannot run large language models on-chain.

**GenLayer solves all of this.** By using non-deterministic calls (`gl.nondet.web.render` and `gl.nondet.exec_prompt`) executed by a decentralized network of nodes, GenLayer allows the contract to:
- Directly read live web page content from both the store and the review URLs.
- Feed the extracted descriptions into a Large Language Model to act as an "Impartial Quality Assurance Inspector".
- Achieve consensus on the qualitative decision (`is_scam`) among validators, combining web connectivity, AI reasoning, and decentralized security in a single transaction.

---

## 🛠️ Project Structure

```
RealityCheckEscrow/
├── contracts/
│   └── realitycheck.py      # GenLayer Intelligent Smart Contract (v0.2.16)
├── frontend/                # Cyberpunk Forensic Scanner UI Dashboard (React + Vite)
└── README.md                # Documentation
```

---

## 🚀 How to Deploy on GenLayer Studio

1. **Access GenLayer Studio**: Open the GenLayer Studio developer environment.
2. **Create Contract File**: Create a new file named `realitycheck.py` under the contracts section.
3. **Paste Code**: Copy the contents of [realitycheck.py](contracts/realitycheck.py) and paste it into the editor.
4. **Deploy**: Build and deploy the contract using the Studio interface. 
5. **Save Address**: Once deployed, copy the contract address (e.g., `0x...`) for the frontend configuration.

---

## 🖥️ How to Run the Frontend Dashboard

1. **Navigate to Frontend**:
   ```bash
   cd frontend
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Configure Environment**:
   Create a `.env` file in the `frontend` folder (or edit the existing one) and set your deployed contract address:
   ```env
   VITE_CONTRACT_ADDRESS=your_deployed_contract_address_here
   ```
4. **Launch Dev Server**:
   ```bash
   npm run dev
   ```
5. **Open Studio**: Open your browser to the local address displayed (e.g., `http://localhost:5173`) to access the Cyberpunk Forensic Scanner UI.
