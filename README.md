# 大语言模型前沿研究 · 本科生调研选题

[打开选题与阅读材料](https://zjyao36.github.io/llm-survey-topics/)

## 长上下文大语言模型中的线性注意力与稀疏注意力

当模型读到一篇长文的最后一句，它怎样找回开头的一个细节？本课题从标准自注意力的计算和缓存开销出发，以 Qwen3-Next 和 DeepSeek-V3.2 为例，调研两种思路：线性注意力怎样把历史信息压缩到可更新的状态中，稀疏注意力怎样为当前词元挑选值得回看的位置。结合长文检索实验，比较两种方法节省了哪些开销，又在什么情况下容易遗漏关键信息。

[线性注意力](https://zjyao36.github.io/llm-survey-topics/linear-attention/index.html#start) · [稀疏注意力](https://zjyao36.github.io/llm-survey-topics/sparse-attention/index.html)

## 混合专家语言模型中的专家路由与负载均衡

混合专家模型（MoE）拥有许多组专家参数，每个词元只调用其中少数几组。这样可以扩大模型容量，但如果路由器总把词元送到同几个专家，就会出现部分设备忙不过来、其他专家又缺少训练样本的问题。本课题以 Switch Transformer 和 DeepSeek-V3 为例，比较两种分配策略：在训练目标中加入均衡约束，以及根据专家负载动态调整路由偏置。重点讨论怎样衡量负载，以及追求均衡会如何影响专家分工和运行效率。

[MoE 负载均衡](https://zjyao36.github.io/llm-survey-topics/moe/index.html)

## 开放式任务中基于评分细则的大语言模型强化学习

一道数学题可以核对最终答案，一份调研报告却可能有多种好写法。模型怎样从这些回答中获得训练信号？本课题调研基于评分细则（rubric）的强化学习：以“结论是否有证据支持、是否回应了问题中的限制条件”为例，追踪评分条目如何制定、评审模型如何逐项判分，以及分数如何汇成奖励并用于更新模型。结合 Rubrics as Rewards 和一份前沿模型技术报告，讨论怎样检验奖励确实鼓励了更好的回答，以及模型可能如何迎合评分规则。

[Rubric RL 与前沿模型案例](https://zjyao36.github.io/llm-survey-topics/rubric-rl/frontier.html)
