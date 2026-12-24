import type { PluginManifest, PluginManifestV2 } from "@/lib/plugins/plugin-types";

const PLUGIN_LOGO_RULES: ReadonlyArray<readonly [RegExp, string]> = [
    [/^adobe-firefly\b/i, "AdobeFirefly"],
    [/^agnes-/i, "AgnesAI"],
    [/^anthropic\b|\bclaude\b/i, "Anthropic"],
    [/^antigravity\b/i, "Antigravity"],
    [/^atlascloud\b/i, "AtlasCloud"],
    [/^autodl-comfyui\b|\bcomfyui\b/i, "ComfyUI"],
    [/^aws-bedrock\b|\bbedrock\b/i, "Bedrock"],
    [/^azure-openai\b|\bazure\b/i, "Azure"],
    [/^baichuan\b/i, "Baichuan"],
    [/^baidu-qianfan\b|^baidu-video\b|\bbaidu\b/i, "BaiduCloud"],
    [/^bfl-flux\b|\bflux\b/i, "Flux"],
    [/midjourney/i, "Midjourney"],
    [/^cohere\b/i, "Cohere"],
    [/^dashscope-minimax\b/i, "Minimax"],
    [/^dashscope-qwen\b|^dashscope-wan|^qianwenai\b/i, "Qwen"],
    [/^dashscope\b/i, "AlibabaCloud"],
    [/^deepseek\b/i, "DeepSeek"],
    [/^doubao\b/i, "Doubao"],
    [/^fal-/i, "Fal"],
    [/^fireworks\b/i, "Fireworks"],
    [/^google-gemini\b|^vertex-gemini\b|^vertex-imagen\b|^vertex-veo\b|\bgemini\b/i, "Gemini"],
    [/^groq\b/i, "Groq"],
    [/^ideogram\b/i, "Ideogram"],
    [/^kimi\b|\bmoonshot\b/i, "Kimi"],
    [/^kling\b/i, "Kling"],
    [/^luma\b/i, "Luma"],
    [/hailuo/i, "Hailuo"],
    [/^minimax\b/i, "Minimax"],
    [/^mistral\b/i, "Mistral"],
    [/^newapi\b/i, "NewAPI"],
    [/^novita\b/i, "Novita"],
    [/^nvidia\b/i, "Nvidia"],
    [/^ollama\b/i, "Ollama"],
    [/^openai\b/i, "OpenAI"],
    [/^openrouter\b/i, "OpenRouter"],
    [/^pika\b/i, "Pika"],
    [/^pixverse\b/i, "PixVerse"],
    [/^recraft\b/i, "Recraft"],
    [/^replicate\b/i, "Replicate"],
    [/^runway\b/i, "Runway"],
    [/^siliconflow\b/i, "SiliconCloud"],
    [/^stability\b/i, "Stability"],
    [/hunyuan/i, "Hunyuan"],
    [/^tencent\b/i, "TencentCloud"],
    [/^together\b/i, "Together"],
    [/^vertex\b/i, "VertexAI"],
    [/^vidu\b/i, "Vidu"],
    [/^vllm\b/i, "Vllm"],
    [/jimeng/i, "Jimeng"],
    [/^volcengine\b|\bseedance\b|\bseedream\b/i, "Volcengine"],
    [/^xai\b|\bgrok\b/i, "XAI"],
    [/^yi\b/i, "Yi"],
    [/^zhipu-cog|^zhipu-glm\b|\bzhipu\b/i, "Zhipu"],
];

export function resolvePluginLogoId(plugin: Pick<PluginManifest | PluginManifestV2, "id" | "name"> | string): string | undefined {
    const id = typeof plugin === "string" ? plugin : plugin.id;
    const name = typeof plugin === "string" ? "" : plugin.name;
    const normalizedId = id.trim().toLowerCase();
    for (const [pattern, logoId] of PLUGIN_LOGO_RULES) {
        if (pattern.test(normalizedId)) return logoId;
    }
    const normalizedName = name.trim().toLowerCase();
    if (normalizedName) {
        for (const [pattern, logoId] of PLUGIN_LOGO_RULES) {
            if (pattern.test(normalizedName)) return logoId;
        }
    }
    return undefined;
}
