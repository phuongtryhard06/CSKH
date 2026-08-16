from langchain_core.prompts import PromptTemplate
from app.ai.engine import get_llm
from app.ai.pii_masker import PIIMasker
from app.ai.fallback import with_fallback
from app.schemas.ai import SummaryResult

SUMMARY_PROMPT = """
You are an AI assistant helping to summarize a long IT Support Ticket conversation.
Read the conversation history and summarize it into 3 strict bullet points:
1. Core Issue: What is the primary problem?
2. Progress: What troubleshooting steps have been taken so far?
3. Next Actions: What is pending or needs to be done next?

Conversation History:
{history}
"""

async def _run_summarizer(history: str) -> SummaryResult:
    llm = get_llm()
    structured_llm = llm.with_structured_output(SummaryResult)
    
    prompt = PromptTemplate.from_template(SUMMARY_PROMPT)
    chain = prompt | structured_llm
    
    result = await chain.ainvoke({"history": history})
    return result

async def ai_summarize_ticket(history: str) -> SummaryResult:
    masked_history = PIIMasker.mask_text(history)
    
    fallback_val = SummaryResult(
        core_issue="Không thể tóm tắt do lỗi hệ thống.",
        progress="Chưa có thông tin",
        next_actions="Vui lòng đọc lại lịch sử chat."
    )
    
    result = await with_fallback(
        func=lambda: _run_summarizer(masked_history),
        fallback_value=fallback_val
    )
    return result
