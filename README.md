<div align="center">

<img src="assets/brasas-de-erebor.svg" width="100%" alt="Matheus Duarte — AI Agents &amp; Evaluation">

**AI Engineer** · Brazil

<a href="https://www.linkedin.com/in/matheus-duarte-6bb16116a/"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/linkedin-dark.png"><img src="assets/linkedin-light.png" width="98" alt="LinkedIn"></picture></a>
<a href="mailto:matheus.s.duarte@proton.me"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/email-dark.png"><img src="assets/email-light.png" width="229" alt="matheus.s.duarte@proton.me"></picture></a>

</div>

---

I build AI agents, and a good chunk of my work goes into figuring out how to get better answers, get them faster, and keep costs down.

<details>
<summary><strong>How I build and evaluate agents</strong></summary>

I work with RAG, tool orchestration, model routing, and automated evals. I’m pretty big on observability, too. I like knowing what’s going on under the hood, where we’re spending time and money, and what we can do about it.

Lately, I’ve been working with specialized models like Jev (and Clef) to handle some of the decisions along the way. There’s no sense in having a large language model do the heavy lifting when a smaller one can get the job done just as well.

**In short**: I keep a close eye on what’s coming out in the AI space. Whenever something looks promising, I put it through its paces and see how well it holds up in real-world scenarios.

</details>

### Selected work

<details>
<summary><strong>Production AI agents</strong></summary>

Built WhatsApp agents with Google ADK, integrating AWS API Gateway, SQS FIFO, Lambda, and PostgreSQL to handle asynchronous conversations, preserve message ordering, and maintain session state across interactions.

</details>

<details>
<summary><strong>Commercial decision-making</strong></summary>

Developed a sales agent for a major telecom provider, combining customer profiles, offer eligibility, pricing constraints, and negotiation rules. Kept commercial calculations and acceptance validation deterministic while letting the LLM handle the conversation.

</details>

<details>
<summary><strong>Context-aware recommendations</strong></summary>

Built a recommendation engine for a Brazilian football club that weighs user intent, sentiment, campaign priorities, and interaction history to decide when to introduce sponsored content, recommend products, or simply stay out of the conversation.

</details>

<details>
<summary><strong>Inference optimization</strong></summary>

Explored lightweight classifiers such as Jev  and Clef for intent detection, tool selection, and model routing. Benchmarked different approaches to see where smaller models could cut latency and inference costs without sacrificing response quality.

</details>

<details>
<summary><strong>Agent evaluation and observability</strong></summary>

Worked with conversation traces, tool calls, and scenario-based evaluations to pinpoint where agents went wrong, distinguish retrieval failures from reasoning errors, and assess how changes to prompts, models, and tools affected performance.

</details>

<details>
<summary><strong>Tools I use</strong></summary>

| Area | Technologies & Practices |
| :--- | :--- |
| Languages | Python, TypeScript, SQL |
| AI & agent frameworks | Google ADK, LangChain, LiteLLM, OpenAI SDK |
| Retrieval & search | Semantic search, hybrid retrieval, reranking, metadata filtering, RAG |
| Vector databases & indexing | pgvector, Pinecone, ChromaDB, OpenSearch |
| Data engineering | PostgreSQL, ETL pipelines, data validation, schema design |
| Inference optimization | Model routing, intent classification, classification models |
| Evaluation & observability | Langfuse, LangSmith, Evals(adk, openai Evals), CloudWatch |
| Cloud & infrastructure | AWS Lambda, ECS, SQS FIFO, API Gateway, RDS... |
| Development & tooling | Docker, Terraform, LocalStack, Git, Linux |

</details>

<img src="assets/coding-activity.svg" width="100%" alt="Coding activity this year. A golden quill marks each active day with a dot.">

---

<sub>✧ Away from code, I’m partial to philosophy, psychology, the occasional rabbit hole, and a train of thought that doesn’t always stay on the tracks.</sub>
