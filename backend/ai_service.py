import json
import asyncio

async def generate_ai_report(entity_id: str, context_data: dict) -> dict:
    """
    Simulates generating a detailed AI investigation report.
    In a real system, this would stream from an LLM.
    """
    is_fraud = context_data.get("is_fraud", False)
    fraud_pattern = context_data.get("fraud_pattern", "None")
    
    # Simulate processing time
    await asyncio.sleep(1)

    if is_fraud:
        confidence = 92
        classification = f"Confirmed {fraud_pattern}"
        evidence = [
            f"Detected rapid transaction velocity associated with {entity_id}.",
            f"Pattern matching indicates {fraud_pattern} topology.",
            "Connections to known high-risk IP addresses identified."
        ]
        recommended_actions = [
            "Freeze account immediately.",
            "Generate Suspicious Activity Report (SAR).",
            "Review connected entities for further exposure."
        ]
    else:
        confidence = 15
        classification = "Normal Activity"
        evidence = [
            f"Transaction velocity for {entity_id} is within normal parameters.",
            "No known fraud patterns matched."
        ]
        recommended_actions = [
            "No action required.",
            "Continue standard monitoring."
        ]

    report = {
        "entity_id": entity_id,
        "confidence_score": confidence,
        "fraud_classification": classification,
        "evidence_collected": evidence,
        "business_impact": "High" if is_fraud else "Low",
        "recommended_actions": recommended_actions,
        "suggested_investigation_steps": [
            "Review transaction timeline.",
            "Inspect linked devices and IPs."
        ]
    }
    return report

if __name__ == "__main__":
    import asyncio
    
    async def test():
        print("Testing Fraudulent Entity:")
        fraud_report = await generate_ai_report("CUST_123", {"is_fraud": True, "fraud_pattern": "Smurfing"})
        print(json.dumps(fraud_report, indent=2))
        
        print("\nTesting Normal Entity:")
        normal_report = await generate_ai_report("CUST_456", {"is_fraud": False})
        print(json.dumps(normal_report, indent=2))

    asyncio.run(test())
