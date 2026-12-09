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
#deployment="gpt-5-nano"
deployment=os.getenv("AZ_OPENAI_DEPLOYMENT")

def az_openai_chat(messages):
    """
    Send messages to Azure OpenAI GPT-5 Nano chat completion.
    Logs token usage and approximate cost.
    """

    response = client.chat.completions.create(
        model=deployment,
        messages=messages
    )

    # Extract response text
    output_text = response.choices[0].message["content"]

    # Extract token usage
    usage = response.usage
    prompt_tokens = usage.prompt_tokens
    completion_tokens = usage.completion_tokens
    total_tokens = usage.total_tokens

    # GPT-5 Nano pricing (approximate, per 1K tokens)
    rate_prompt = 0.000250 / 1000   # $0.00025 per 1K input tokens
    rate_completion = 0.002000 / 1000  # $0.00200 per 1K output tokens

    cost = (prompt_tokens * rate_prompt) + (completion_tokens * rate_completion)

    # Log usage and cost
    print(f"Prompt tokens: {prompt_tokens}, Completion tokens: {completion_tokens}, Total: {total_tokens}")
    print(f"Approximate cost (GPT-5 Nano): ${cost:.6f}")

    return output_text


class ChatPromptBuilder:
    """
    Utility class to build structured messages for Azure OpenAI chat completion.
    """

    def __init__(self):
        self.messages = []

    def add_pre_prompt(self, text: str):
        if text:
            self.messages.append({"role": "system", "content": text})

    def add_prompt(self, text: str):
        if text:
            self.messages.append({"role": "user", "content": text})

    def add_post_prompt(self, text: str):
        if text:
            self.messages.append({"role": "system", "content": text})

    def add_file_urls(self, files):
        """
        Attach one or more file URLs as structured content.
        Each file should be provided as a tuple: (url, file_type).
        Example: [("https://example.com/doc.pdf", "pdf"), ("https://example.com/readme.md", "md")]
        """
        if not files:
            return

        if isinstance(files, str):
            files = [(files, None)]
        elif isinstance(files, tuple):
            files = [files]

        content_items = [{"type": "text", "text": "Here are file inputs:"}]
        for url, ftype in files:
            item = {"type": "file_url", "file_url": url}
            if ftype:
                item["file_type"] = ftype.lower()
            content_items.append(item)

        self.messages.append({"role": "user", "content": content_items})

    def add_base64_files(self, files):
        """
        Attach one or more files as base64 content.
        Each file should be provided as a tuple: (base64_string, file_type).
        Example: [(file_b64, "jpg"), (file_b642, "pdf")]
        """
        if not files:
            return

        if isinstance(files, tuple):
            files = [files]

        content_items = [{"type": "text", "text": "Here are base64 file inputs:"}]
        for file_b64, ftype in files:
            item = {
                "type": "file_data",
                "file_data": f"data:application/{ftype.lower()};base64,{file_b64}"
            }
            content_items.append(item)

        self.messages.append({"role": "user", "content": content_items})

    def build(self):
        return self.messages


