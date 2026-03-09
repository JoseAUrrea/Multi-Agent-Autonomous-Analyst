# Multi-Agent-Autonomous-Analyst
A system where multiple AI agents collaborate to analyze business data

## System Architecture

This system uses a multi-agent architecture built with LangGraph, where specialized agents collaborate to retrieve, analyze, and generate business insights from structured and unstructured data sources.

Agents:
- Retriever Agent (SQL + Vector Search)
- Analyst Agent (LLM reasoning)
- Report Generator Agent
- Critic Agent (self-evaluation loop)
