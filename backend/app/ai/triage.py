from langchain_core.prompts import PromptTemplate
from app.ai.engine import get_llm
from app.ai.pii_masker import PIIMasker
from app.ai.fallback import with_fallback, get_triage_fallback
from app.schemas.ai import TriageResult

TRIAGE_PROMPT = """
You are an IT Service Desk AI Triage system.
Analyze the following support ticket description and classify it.

Categories allowed:
- ACCOUNT_AUTH (login, password reset, 2FA)
- SOFTWARE_BUG (app crashes, software errors)
- NETWORK_INFRA (vpn, wifi, server down)
- ACCESS_RESOURCE (permissions, folder access)
- TECH_GUIDE (how-to questions, setup guides)
- Uncategorized (if none match)

Priorities:
- P1 (Critical): Company-wide outage, VIP locked out, severe data loss.
- P2 (High): Department-wide issue, high-impact bug.
- P3 (Medium): Single user issue preventing work.
- P4 (Low): General questions, cosmetic bugs, requests for future access.

Ticket Description:
{description}

Analyze the text and provide the category, priority, and your confidence score.
"""

async def _run_triage(description: str) -> TriageResult:
    llm = get_llm()
    # For structured output in LangChain
    structured_llm = llm.with_structured_output(TriageResult)
    
    prompt = PromptTemplate.from_template(TRIAGE_PROMPT)
    chain = prompt | structured_llm
    
    result = await chain.ainvoke({"description": description})
    return result

async def ai_triage_ticket(description: str) -> TriageResult:
    # 1. Mask PII
    masked_desc = PIIMasker.mask_text(description)
    
    # 2. Run with Fallback (Timeout 4s)
    result = await with_fallback(
        func=lambda: _run_triage(masked_desc),
        fallback_value=get_triage_fallback()
    )
    return result
