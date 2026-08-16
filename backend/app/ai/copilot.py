from langchain_core.prompts import PromptTemplate
from app.ai.engine import get_llm
from app.ai.pii_masker import PIIMasker
from app.ai.fallback import with_fallback
from app.schemas.ai import CopilotResult

COPILOT_PROMPT = """
You are an IT Support AI Copilot assisting a human agent.
Your goal is to draft a polite, professional reply to the customer based on their ticket description and any relevant knowledge base articles retrieved.

If the knowledge base does not contain enough information to solve the issue, draft a reply asking the customer for specific clarifying details.

Ticket Description:
{description}

Relevant Knowledge Base Articles:
{kb_context}

Provide a drafted reply and indicate if more information is needed from the customer.
"""

async def _run_copilot(description: str, kb_context: str) -> CopilotResult:
    llm = get_llm()
    structured_llm = llm.with_structured_output(CopilotResult)
    
    prompt = PromptTemplate.from_template(COPILOT_PROMPT)
    chain = prompt | structured_llm
    
    result = await chain.ainvoke({
        "description": description,
        "kb_context": kb_context
    })
    return result

async def ai_draft_reply(description: str, kb_context: str = "") -> CopilotResult:
    masked_desc = PIIMasker.mask_text(description)
    masked_kb = PIIMasker.mask_text(kb_context)
    
    fallback_val = CopilotResult(
        draft_reply="Xin chào, chúng tôi đã tiếp nhận yêu cầu của bạn và đang tiến hành kiểm tra.",
        needs_more_info=False
    )
    
    result = await with_fallback(
        func=lambda: _run_copilot(masked_desc, masked_kb),
        fallback_value=fallback_val
    )
    return result
