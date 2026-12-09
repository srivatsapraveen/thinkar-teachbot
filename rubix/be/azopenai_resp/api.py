from typing import List, Dict, Optional
import os, requests, json
from openai import AzureOpenAI
from dotenv import load_dotenv
import time

load_dotenv()

# Global client initialization
_api_key = os.getenv("AZ_OPENAI_KEY")
_api_ver = os.getenv("AZ_OPENAI_API_VER")
_api_url = os.getenv("AZ_OPENAI_ENDPOINT")

client = AzureOpenAI(
    api_key=_api_key,
    api_version=_api_ver,
    azure_endpoint=_api_url
)
#DEPLOYMENT_NAME="rubix-41-nano"
DEPLOYMENT_NAME=os.getenv("AZ_OPENAI_DEPLOYMENT")
print ('>>>>>>>>>>>>>>>>>' + DEPLOYMENT_NAME)
import json
from typing import List, Dict, Optional

def az_openai_response(
    messages: List[Dict],
    content_blocks: Optional[List[Dict]] = None,
    temperature: float = 0.7,
    max_tokens: int = 16384
) -> str:
    """
    Calls Azure OpenAI GPT-5-nano Responses API with support for file/image URLs and uploaded file IDs.
    Accepts pre-built messages and optional content blocks.
    Logs token usage and precise cost based on Azure pricing.
    """

    # If content_blocks are provided, attach them to the last user message
    if content_blocks:
        for msg in reversed(messages):
            if msg["role"] == "user":
                msg["content"] = content_blocks
                break

    kwargs = {
        "model": DEPLOYMENT_NAME,   # e.g. "gpt-5-nano"
        "input": messages,
        "max_output_tokens": max_tokens
    }

    # Only include temperature if the model supports it 
    #if temperature is not None and DEPLOYMENT_NAME not in ["gpt-5-nano"]: 
    #    kwargs["temperature"] = temperature

    #if return_json:
    #    kwargs["response_format"] = "json"

    #print("📤 Request payload:")
    #print(json.dumps(kwargs, indent=2))

    # Call Responses API
    start_tm = time.time()
    response = client.responses.create(**kwargs)
    end_tm = time.time()

    latency = end_tm - start_tm 
    print(f"⏱️ Model call latency: {latency:.2f} seconds")

    # Token usage
    usage = response.usage
    input_tokens = usage.input_tokens if usage else 0
    output_tokens = usage.output_tokens if usage else 0
    total_tokens = usage.total_tokens if usage else 0

    # ✅ Real Azure GPT-5-nano pricing
    input_rate = 0.00005    # $ per 1k input tokens
    output_rate = 0.0004    # $ per 1k output tokens

    input_cost = (input_tokens / 1000) * input_rate
    output_cost = (output_tokens / 1000) * output_rate
    total_cost = input_cost + output_cost

    print(f"🔢 Tokens used: Input={input_tokens}, Output={output_tokens}, Total={total_tokens}")
    print(f"💰 Cost breakdown: Input=${input_cost:.6f}, Output=${output_cost:.6f}, Total=${total_cost:.6f}")

    #print("📥 Full response:")
    #print(json.dumps(response.model_dump(), indent=2))

    # Extract output text safely
    output_text = None
    if response.output:
        for item in response.output:
            if item.type == "message" and hasattr(item, "content"):
                for block in item.content:
                    if block.type == "output_text":
                        output_text = block.text
                        break
            if output_text:
                break

    #print("📝 Model output:")
    #print(output_text)

    return output_text

def az_openai_chatcompletion(
    messages: List[Dict],
    temperature: float = 0.7,
    max_tokens: int = 16384
) -> str:
    """
    Calls Azure OpenAI ChatCompletions API.
    Accepts pre-built messages in the OpenAI chat format.
    Logs token usage and precise cost based on Azure pricing.
    """

    kwargs = {
        "model": DEPLOYMENT_NAME,   # e.g. "gpt-35-turbo" or "gpt-4"
        "messages": messages,
        "max_tokens": max_tokens,
        "temperature": temperature
    }

    #print("📤 Request payload:")
    #print(json.dumps(kwargs, indent=2))

    # Call ChatCompletions API
    start_tm = time.time()
    response = client.chat.completions.create(**kwargs)
    end_tm = time.time()

    latency = end_tm - start_tm
    print(f"⏱️ Model call latency: {latency:.2f} seconds")

    # Token usage
    usage = response.usage
    input_tokens = usage.prompt_tokens if usage else 0
    output_tokens = usage.completion_tokens if usage else 0
    total_tokens = usage.total_tokens if usage else 0

    # ✅ Example Azure pricing (adjust for your model)
    input_rate = 0.00005    # $ per 1k input tokens
    output_rate = 0.0004    # $ per 1k output tokens

    input_cost = (input_tokens / 1000) * input_rate
    output_cost = (output_tokens / 1000) * output_rate
    total_cost = input_cost + output_cost

    print(f"🔢 Tokens used: Input={input_tokens}, Output={output_tokens}, Total={total_tokens}")
    print(f"💰 Cost breakdown: Input=${input_cost:.6f}, Output=${output_cost:.6f}, Total=${total_cost:.6f}")

    # Extract output text safely
    output_text = None
    if response.choices:
        output_text = response.choices[0].message.content

    #print("📝 Model output:")
    #print(output_text)

    return output_text

def az_openai_upload_file(client: AzureOpenAI, file_path: str, purpose: str = "assistants") -> str:
    """
    Upload a file to Azure OpenAI and return the file_id.
    :param client: AzureOpenAI client
    :param file_path: Path to the file
    :param purpose: Purpose of the file (default 'assistants')
    :return: file_id string
    """
    with open(file_path, "rb") as f:
        uploaded_file = client.files.create(file=f, purpose=purpose)
    return uploaded_file.id


class PromptBuilder5:
    FILE_MIME_MAP = {
        ".txt": "text/plain",
        ".md": "text/markdown",
        ".csv": "text/csv",
        ".json": "application/json",
        ".pdf": "application/pdf"
    }

    IMAGE_MIME_MAP = {
        ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg",
        ".png": "image/png",
        ".gif": "image/gif",
        ".webp": "image/webp"
    }

    LANGUAGE_MAP = {
        "en-IN": "English (India)",
        "en-US": "English (United States)",
        "en-GB": "English (United Kingdom)",
        "kn-IN": "Kannada (India)",
        "ml-IN": "Malayalam (India)",
        "ta-IN": "Tamil (India)",
        "te-IN": "Telugu (India)",
        "mr-IN": "Marathi (India)",
        "gu-IN": "Gujarati (India)",
        "bn-IN": "Bengali (India)",
        "hi-IN": "Hindi (India)"
    }

    def __init__(self):
        # 🔹 Default to en-IN everywhere
        self.system_message = None
        self.system_language = "en-IN"

        self.pre_prompt_context = ""
        self.pre_context_language = "en-IN"

        self.prompt_text = ""
        self.prompt_language = "en-IN"

        self.post_prompt_context = ""
        self.post_context_language = "en-IN"

        self.output_format = ""
        self.output_language = "en-IN"
        self.output_type = None   # "json" or "markdown"

        self.base64_images = []      # base64-encoded images
        self.file_urls = []       # temporary file URLs
        self.image_urls = []      # temporary image URLs
        self.embedded_text_blocks = []  # embedded text blocks
        self.uploaded_file_ids = []     # long-term uploaded files

        # 🔹 default response length policy
        self.length_config = {
            "very_short": 1,
            "short": 1,
            "regular": 3,
            "long": 5,
            "very_long": 5,
            "max_sentences": 5
        }
        self.response_length_policy = self._build_length_policy()

    # --- language validation ---
    def _validate_language(self, lang: str):
        if lang not in self.LANGUAGE_MAP:
            raise ValueError(
                f"Language '{lang}' is not supported. Supported locales: {list(self.LANGUAGE_MAP.keys())}"
            )

    def translate_instruction(self, lang: str, mode: str = "input") -> str:
        self._validate_language(lang)
        lang_name = self.LANGUAGE_MAP[lang]
        if mode == "input":
            return f"(This text is in {lang_name})"
        elif mode == "output":
            return f"Always reply in {lang_name}"
        return f"(Language: {lang_name})"

    # --- setters ---
    def set_system_message(self, message, lang="en-IN"):
        self._validate_language(lang)
        self.system_message = message
        self.system_language = lang
        return self

    def set_pre_prompt_context(self, context, lang="en-IN"):
        self._validate_language(lang)
        self.pre_prompt_context = context
        self.pre_context_language = lang
        return self

    def set_prompt_text(self, text, lang="en-IN"):
        self._validate_language(lang)
        self.prompt_text = text
        self.prompt_language = lang
        return self

    def set_post_prompt_context(self, context, lang="en-IN"):
        self._validate_language(lang)
        self.post_prompt_context = context
        self.post_context_language = lang
        return self

    def set_output_format(self, format_instruction, lang="en-IN", output_type=None):
        self._validate_language(lang)
        self.output_format = format_instruction
        self.output_language = lang
        self.output_type = output_type
        return self

    def set_response_length_policy(self, very_short=1, short=1, regular=3, long=5, very_long=5, max_sentences=5):
        """
        Configure sentence limits for different response styles.
        """
        self.length_config = {
            "very_short": min(very_short, max_sentences),
            "short": min(short, max_sentences),
            "regular": min(regular, max_sentences),
            "long": min(long, max_sentences),
            "very_long": min(very_long, max_sentences),
            "max_sentences": max_sentences
        }
        self.response_length_policy = self._build_length_policy()
        return self

    def _build_length_policy(self):
        return (
            f"Limit responses to {self.length_config['regular']} sentences by default. "
            f"If the input says 'answer in brief', reply in {self.length_config['very_short']} sentence(s). "
            f"If the input says 'answer in short', reply in {self.length_config['short']} sentence(s). "
            f"If the input says 'answer in long', reply in {self.length_config['long']} sentence(s). "
            f"If the input says 'answer in detail', reply in {self.length_config['very_long']} sentence(s). "
            f"Never exceed {self.length_config['max_sentences']} sentences."
        )

    # --- helpers for files/images ---
    def _detect_mime_type(self, url: str, is_image: bool = False) -> str:
        # Handle data URLs directly
        if url.startswith("data:"):
            # Example: data:image/jpeg;base64,...
            try:
                mime_type = url.split(";")[0].replace("data:", "")
                return mime_type
            except Exception:
                raise ValueError(f"Could not detect MIME type from data URL: {url}")

        # Fallback: detect from file extension
        ext = os.path.splitext(url)[-1].lower()
        mime_map = self.IMAGE_MIME_MAP if is_image else self.FILE_MIME_MAP
        if ext in mime_map:
            return mime_map[ext]

        raise ValueError(f"Unsupported extension '{ext}' for {'image' if is_image else 'file'}: {url}")

    def add_base64_image(self, base64_str, lang="en-IN"):
        self._validate_language(lang)
        data_url = f"data:image/jpeg;base64,{base64_str}"
        mime_type = self._detect_mime_type(data_url, is_image=True)
        self.base64_images.append({"url": data_url, "mime_type": mime_type, "language": lang})
        return self
    

    def add_file_url(self, url, lang="en-IN"):
        self._validate_language(lang)
        mime_type = self._detect_mime_type(url, is_image=False)
        try:
            response = requests.get(url)
            response.raise_for_status()
            content = response.text
            self.file_urls.append({"url": url, "mime_type": mime_type, "content": content, "language": lang})
        except requests.RequestException as e:
            raise ValueError(f"Failed to fetch file from URL: {url}\nError: {e}")
        return self

    def add_image_url(self, url, lang="en-IN"):
        self._validate_language(lang)
        mime_type = self._detect_mime_type(url, is_image=True)
        self.image_urls.append({"url": url, "mime_type": mime_type, "language": lang})
        return self

    def add_uploaded_file_id(self, file_id, lang="en-IN"):
        self._validate_language(lang)
        self.uploaded_file_ids.append({"file_id": file_id, "language": lang})
        return self

    def embed_file_from_url(self, url: str, lang="en-IN", label: str = None, max_chars: int = 8000):
        self._validate_language(lang)
        try:
            response = requests.get(url)
            response.raise_for_status()
            content = response.text

            filename = os.path.basename(url)
            label = label or f"Content from {filename}"

            if len(content) > max_chars:
                head, tail = content[:2000], content[-2000:]
                summarized = f"{label} (summarized):\n\n[Start]\n{head}\n\n... [truncated] ...\n\n[End]\n{tail}"
                text_block = {"type": "input_text", "text": f"{self.translate_instruction(lang)}\n{summarized}"}
            else:
                text_block = {"type": "input_text", "text": f"{self.translate_instruction(lang)}\n{label}:\n\n{content}"}

            self.embedded_text_blocks.append(text_block)
        except requests.RequestException as e:
            raise ValueError(f"Failed to fetch file from URL: {url}\nError: {e}")
        return self

    # --- build for Responses API ---
    def build_input(self):
        input_blocks = []

        # system role
        if self.system_message:
            input_blocks.append({
                "role": "system",
                "content": [
                    {
                        "type": "input_text",
                        "text": f"{self.translate_instruction(self.system_language)}\n{self.system_message}"
                    }
                ]
            })

        # user role
        user_content = []

        # pre/prompt/post contexts
        if self.pre_prompt_context:
            user_content.append({
                "type": "input_text",
                "text": f"{self.translate_instruction(self.pre_context_language)}\n{self.pre_prompt_context}"
            })

        if self.prompt_text:
            user_content.append({
                "type": "input_text",
                "text": f"{self.translate_instruction(self.prompt_language)}\n{self.prompt_text}"
            })

        if self.post_prompt_context:
            user_content.append({
                "type": "input_text",
                "text": f"{self.translate_instruction(self.post_context_language)}\n{self.post_prompt_context}"
            })

        # output format + language instruction
        if self.output_format:
            format_text = f"{self.translate_instruction(self.output_language, mode='output')}\n{self.output_format}"
            if self.output_type == "json":
                format_text += "\n\n[Output must be valid JSON]"
            elif self.output_type == "markdown":
                format_text += "\n\n[Output must be in Markdown]"
            user_content.append({"type": "input_text", "text": format_text})

        # enforce sentence length policy
        user_content.append({"type": "input_text", "text": self.response_length_policy})

        # embedded text blocks
        user_content.extend(self.embedded_text_blocks)

        # base64 images
        for b64 in self.base64_images:
            user_content.append({
                "type": "input_image",
                "image_url": b64["url"]
            })

        # file URLs (temporary, treated as input_text)
        for f in self.file_urls:
            user_content.append({
                "type": "input_text",
                "text": f"{self.translate_instruction(f['language'])}\nTemporary file ({f['url']}):\n\n{f['content']}"
            })

        # image URLs
        for img in self.image_urls:
            user_content.append({
                "type": "input_image",
                "image_url": img["url"]
            })

        # uploaded file IDs (long-term)
        for uf in self.uploaded_file_ids:
            user_content.append({
                "type": "input_file",
                "input_file": {"file_id": uf["file_id"]}
            })

        # finalize user role
        input_blocks.append({"role": "user", "content": user_content})
        return input_blocks




def correct_and_translate_text(text: str) -> str:
    """
    Fixes grammar mistakes and translates mixed/non-English text to English.
    """
    messages = [
        {
            "role": "user",
            "content": (
                "Fix grammar mistakes in the text below. If any part of the text is in a "
                "language other than English, or is a mix of English and another language, "
                "translate the entire text into clear English. Return ONLY the corrected text, "
                "with no explanation, no quotes, and no extra commentary.\n\n"
                f"Text: {text}"
            )
        }
    ]

    resp = az_openai_response(messages=messages)
    return resp.strip()

