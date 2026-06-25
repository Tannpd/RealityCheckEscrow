# v0.2.16
# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }

# =============================================================================
#  realitycheck.py — RealityCheck Escrow E-Commerce Anti-Scam Protocol
#  GenLayer Intelligent Contract (v0.2.16)
# =============================================================================

from genlayer import *
import json

class Contract(gl.Contract):
    """
    RealityCheck Escrow
    ===================
    Deploys a decentralized escrow pool that guards buyers against misleading dropshipping,
    counterfeit items, or fake storefronts. The buyer locks funds. If a dispute is opened,
    the contract uses dual web.render scraping and AI consensus execution to verify the product's
    expectations (Store URL) against reality (Review URL), executing refunds or releases automatically.
    """

    # Monotonic escrow counter
    escrows_count:             u64

    # Storage Mappings (TreeMap initialized by the VM; do not reassign in __init__)
    escrow_buyer:              TreeMap[u64, Address]
    escrow_seller:             TreeMap[u64, Address]
    escrow_amount:             TreeMap[u64, u256]
    escrow_status:             TreeMap[u64, str]       # "ACTIVE", "RELEASED", "REFUNDED", "DISPUTED", "FAILED"
    escrow_store_url:          TreeMap[u64, str]
    escrow_review_url:         TreeMap[u64, str]
    escrow_discrepancy_score:  TreeMap[u64, u256]      # Bullshit Meter: 0 to 100
    escrow_qa_analysis:        TreeMap[u64, str]       # Forensic inspector log

    # ═══════════════════════════════════════════════════════════════════
    # CONSTRUCTOR
    # ═══════════════════════════════════════════════════════════════════
    def __init__(self) -> None:
        """
        Constructor. Standard GenLayer initialization.
        TreeMaps are pre-initialized by the VM and must not be reassigned.
        """
        self.escrows_count = 0

    # ═══════════════════════════════════════════════════════════════════
    # PUBLIC WRITE: CREATE ESCROW
    # ═══════════════════════════════════════════════════════════════════
    @gl.public.write
    def create_escrow(self, seller: Address) -> int:
        """
        Buyer calls this to lock native GEN tokens into escrow, specifying the seller.
        """
        amount = int(gl.message.value)
        if amount <= 0:
            raise UserError("You must lock a positive GEN amount in the escrow.")

        eid = self.escrows_count

        self.escrow_buyer[eid] = gl.message.sender_address
        self.escrow_seller[eid] = seller
        self.escrow_amount[eid] = amount
        self.escrow_status[eid] = "ACTIVE"
        self.escrow_store_url[eid] = ""
        self.escrow_review_url[eid] = ""
        self.escrow_discrepancy_score[eid] = 0
        self.escrow_qa_analysis[eid] = "Escrow established. Awaiting release or dispute."

        self.escrows_count = int(eid) + 1
        return int(eid)

    # ═══════════════════════════════════════════════════════════════════
    # PUBLIC WRITE: MANUAL RELEASE BY BUYER
    # ═══════════════════════════════════════════════════════════════════
    @gl.public.write
    def release_escrow(self, escrow_id: int) -> None:
        """
        Allows the buyer to release the locked funds manually if they are satisfied.
        """
        if escrow_id < 0 or escrow_id >= int(self.escrows_count):
            raise UserError("Escrow does not exist.")

        status = self.escrow_status.get(escrow_id, "ACTIVE")
        if status != "ACTIVE":
            raise UserError("Escrow is not in active state.")

        buyer = self.escrow_buyer.get(escrow_id, Address("0x0000000000000000000000000000000000000000"))
        if gl.message.sender_address != buyer:
            raise UserError("Only the designated buyer can release this escrow.")

        seller = self.escrow_seller.get(escrow_id, Address("0x0000000000000000000000000000000000000000"))
        amount = int(self.escrow_amount.get(escrow_id, 0))

        if amount <= 0:
            raise UserError("No funds found in the escrow pool.")

        # Reentrancy protection: clear balance and change status first
        self.escrow_amount[escrow_id] = 0
        self.escrow_status[escrow_id] = "RELEASED"
        self.escrow_qa_analysis[escrow_id] = "Buyer manually released funds to seller."

        # Transfer native GEN to seller
        other = gl.get_contract_at(seller)
        other.emit_transfer(value=u256(amount))

    # ═══════════════════════════════════════════════════════════════════
    # PUBLIC WRITE: RESOLVE DISPUTE WITH AI COMPARATIVE CONSENSUS
    # ═══════════════════════════════════════════════════════════════════
    @gl.public.write
    def open_dispute(self, escrow_id: int, store_url: str, review_url: str) -> None:
        """
        Buyer triggers this when the product does not match the advertisement.
        Retrieves store content and review content using dual non-deterministic web rendering,
        and uses AI consensus to determine if a scam has occurred.
        """
        if escrow_id < 0 or escrow_id >= int(self.escrows_count):
            raise UserError("Escrow does not exist.")

        status = self.escrow_status.get(escrow_id, "ACTIVE")
        if status != "ACTIVE" and status != "FAILED":
            raise UserError("Escrow is not in active or failed state.")

        buyer = self.escrow_buyer.get(escrow_id, Address("0x0000000000000000000000000000000000000000"))
        if gl.message.sender_address != buyer:
            raise UserError("Only the designated buyer can open a dispute.")

        if len(store_url.strip()) == 0 or len(review_url.strip()) == 0:
            raise UserError("Store URL and Review URL cannot be empty.")

        # Record dispute details
        self.escrow_store_url[escrow_id] = store_url.strip()
        self.escrow_review_url[escrow_id] = review_url.strip()
        self.escrow_status[escrow_id] = "DISPUTED"
        self.escrow_qa_analysis[escrow_id] = "Dispute opened. Executing Forensic AI Analysis."

        # ── Non-Deterministic Execution block ───────────────────────────
        def leader_fn() -> str:
            # 1. Scraping Expectation (Store URL)
            store_failed = False
            try:
                store_raw = gl.nondet.web.render(store_url)
                store_text = store_raw.strip()
            except Exception as e:
                store_failed = True
                store_text = f"ERROR: Store page failed to load: {str(e)}"

            # 2. Scraping Reality (Review URL)
            review_failed = False
            try:
                review_raw = gl.nondet.web.render(review_url)
                review_text = review_raw.strip()
            except Exception as e:
                review_failed = True
                review_text = f"ERROR: Review page failed to load: {str(e)}"

            # Edge Case: Both URLs completely unreachable
            if store_failed and review_failed:
                return json.dumps({
                    "error": "BOTH_URLS_FAILED",
                    "is_scam": True,  # Default to buyer protection if seller domain is fully deleted/rugpulled
                    "discrepancy_score": 100,
                    "qa_analysis": "Forensic scanner failed to scrape both the store and review page. Defaulting to scam to protect buyer funds."
                })

            # Format final texts for prompt
            store_excerpt = store_text[:4000]
            review_excerpt = review_text[:4000]

            # 3. Prompt construction for Quality Assurance AI
            prompt = f"""You are an Impartial Quality Assurance Inspector on a decentralized escrow platform.
Your task is to analyze claims of false advertising, counterfeit products, or deceptive dropshipping by comparing the advertised product page (Expectation) with the buyer's public complaint/review (Reality).

Store URL: {store_url}
Store Page Scraped Text:
--- START EXPECTATION STORE TEXT ---
{store_excerpt}
--- END EXPECTATION STORE TEXT ---

Review URL: {review_url}
Review Page Scraped Text:
--- START REALITY REVIEW TEXT ---
{review_excerpt}
--- END REALITY REVIEW TEXT ---

Please analyze:
1. What was promised by the seller (materials, features, specifications, product type).
2. What was actually received or documented by the buyer.
3. If the store page failed to load (e.g. 404 or empty), treat it as a strong sign of a store shutdown / exit scam.
4. If there is a massive gap between expectation and reality (e.g. counterfeit, completely different material, missing core functions), set "is_scam" to true.
5. If the discrepancy is minor, cosmetic, or standard buyer's remorse, set "is_scam" to false.
6. Calculate a "discrepancy_score" between 0 and 100 (100 being completely different/fraudulent, 0 being identical).

Your output MUST be a single, valid JSON object with EXACTLY the following keys:
{{
  "is_scam": true | false,
  "discrepancy_score": <int between 0 and 100>,
  "qa_analysis": "<2-3 sentences of professional, technical QA summary of the differences>"
}}
Do NOT wrap the JSON in markdown code blocks (such as ```json). Do NOT add any extra text or conversation. Only return the raw JSON."""

            try:
                raw_output = gl.nondet.exec_prompt(prompt)
            except Exception as e:
                return json.dumps({
                    "error": f"LLM_EXECUTION_FAILED: {str(e)}",
                    "is_scam": False,
                    "discrepancy_score": 0,
                    "qa_analysis": "Failed to execute AI inspection prompt."
                })

            cleaned = raw_output.strip()
            # Clean markdown code blocks if present
            if cleaned.startswith("```"):
                lines = cleaned.split("\n")
                inner = []
                for line in lines[1:]:
                    if line.strip() == "```":
                        break
                    inner.append(line)
                cleaned = "\n".join(inner).strip()

            try:
                parsed = json.loads(cleaned)
                is_scam = bool(parsed.get("is_scam", False))
                score = int(parsed.get("discrepancy_score", 0))
                analysis = str(parsed.get("qa_analysis", "No QA report.")).strip()

                if score < 0: score = 0
                if score > 100: score = 100

                return json.dumps({
                    "is_scam": is_scam,
                    "discrepancy_score": score,
                    "qa_analysis": analysis[:1000]
                })
            except Exception as e:
                return json.dumps({
                    "error": f"JSON_PARSE_FAILED: {str(e)}",
                    "is_scam": False,
                    "discrepancy_score": 0,
                    "qa_analysis": f"AI response was not valid JSON: {cleaned}"
                })

        def validator_fn(leader_result: str) -> bool:
            """
            Semantic Consensus Validator: Ensures different node executions agree on
            the core is_scam boolean decision. Allows minor changes in discrepancy score
            or natural language paragraphs.
            """
            try:
                leader_data = json.loads(leader_result)
            except Exception:
                return False

            if "error" in leader_data:
                allowed_errors = {"BOTH_URLS_FAILED", "LLM_EXECUTION_FAILED", "JSON_PARSE_FAILED"}
                return any(err in str(leader_data.get("error", "")) for err in allowed_errors)

            validator_raw = leader_fn()
            try:
                validator_data = json.loads(validator_raw)
            except Exception:
                return True  # Abstain (agree) if validator node faces local issue

            if "error" in validator_data:
                return True

            leader_scam = bool(leader_data.get("is_scam", False))
            validator_scam = bool(validator_data.get("is_scam", False))

            return leader_scam == validator_scam

        # ── Execute Consensus on GenLayer VM ────────────────────────────
        consensus_json = gl.vm.run_nondet_unsafe(leader_fn, validator_fn)

        try:
            res = json.loads(consensus_json)
        except Exception:
            self.escrow_status[escrow_id] = "FAILED"
            self.escrow_qa_analysis[escrow_id] = "Consensus outcome was unparseable."
            return

        if "error" in res:
            self.escrow_status[escrow_id] = "FAILED"
            self.escrow_qa_analysis[escrow_id] = f"Dispute failed: {res.get('error')}. Info: {res.get('qa_analysis')}"
            return

        is_scam = bool(res.get("is_scam", False))
        score = int(res.get("discrepancy_score", 0))
        analysis = str(res.get("qa_analysis", "AI inspection completed."))

        self.escrow_discrepancy_score[escrow_id] = score
        self.escrow_qa_analysis[escrow_id] = analysis

        amount = int(self.escrow_amount.get(escrow_id, 0))
        if amount <= 0:
            raise UserError("No funds found in the escrow pool.")

        if is_scam:
            # Refund to Buyer
            self.escrow_amount[escrow_id] = 0
            self.escrow_status[escrow_id] = "REFUNDED"

            other = gl.get_contract_at(buyer)
            other.emit_transfer(value=u256(amount))
        else:
            # Release to Seller
            self.escrow_amount[escrow_id] = 0
            self.escrow_status[escrow_id] = "RELEASED"

            seller = self.escrow_seller.get(escrow_id, Address("0x0000000000000000000000000000000000000000"))
            other = gl.get_contract_at(seller)
            other.emit_transfer(value=u256(amount))

    # ═══════════════════════════════════════════════════════════════════
    # READ-ONLY VIEW METHODS
    # ═══════════════════════════════════════════════════════════════════
    @gl.public.view
    def get_escrow(self, escrow_id: int) -> str:
        """
        Returns a JSON-serialized representation of an escrow.
        """
        if escrow_id < 0 or escrow_id >= int(self.escrows_count):
            return "{}"

        buyer = self.escrow_buyer.get(escrow_id, Address("0x0000000000000000000000000000000000000000"))
        seller = self.escrow_seller.get(escrow_id, Address("0x0000000000000000000000000000000000000000"))
        amount = int(self.escrow_amount.get(escrow_id, 0))
        status = self.escrow_status.get(escrow_id, "ACTIVE")
        store = self.escrow_store_url.get(escrow_id, "")
        review = self.escrow_review_url.get(escrow_id, "")
        score = int(self.escrow_discrepancy_score.get(escrow_id, 0))
        analysis = self.escrow_qa_analysis.get(escrow_id, "")

        return json.dumps({
            "id": escrow_id,
            "buyer": str(buyer),
            "seller": str(seller),
            "amount": amount,
            "status": status,
            "store_url": store,
            "review_url": review,
            "discrepancy_score": score,
            "qa_analysis": analysis
        })

    @gl.public.view
    def get_escrows_count(self) -> int:
        """
        Returns the total number of escrows created.
        """
        return int(self.escrows_count)
