import uuid,os,json,requests,time
from dotenv import load_dotenv

az_translation_api_key = os.getenv("AZ_TRANSLATION_KEY")
endpoint = "https://api.cognitive.microsofttranslator.com"
location = "centralindia"

def translate_texts(from_lang: str, to_lang: str, texts: list[str]) -> list[str]:
    """
    Translate an array of texts using Azure Translation Service.
    
    Args:
        from_lang (str): Source language code (e.g., 'en').
        to_lang (str): Target language code (e.g., 'zh-Hans').
        texts (list[str]): List of text strings to translate.
    
    Returns:
        list[str]: List of translated text strings.
    References :
        https://learn.microsoft.com/en-us/azure/ai-services/translator/language-support
        https://learn.microsoft.com/en-us/azure/ai-services/translator/text-translation/reference/v3/translate

    """
    path = "/translate"
    constructed_url = endpoint + path

    params = {
        "api-version": "3.0",
        "from": from_lang,
        "to": to_lang
    }

    headers = {
        "Ocp-Apim-Subscription-Key": az_translation_api_key,
        "Ocp-Apim-Subscription-Region": location,
        "Content-type": "application/json",
        "X-ClientTraceId": str(uuid.uuid4())
    }

    body = [{"text": t} for t in texts]

    try:
        response = requests.post(
            constructed_url, params=params, headers=headers, json=body, timeout=10
        )
        response.raise_for_status()  # Raise HTTPError for bad responses
        response_json = response.json()

        # Validate response structure
        translations = []
        for item in response_json:
            if "translations" in item and item["translations"]:
                translations.append(item["translations"][0]["text"])
            else:
                translations.append("[Translation unavailable]")
        return translations

    except requests.exceptions.Timeout:
        print("Error: Request timed out.")
        return ["[Error: Timeout]"] * len(texts)

    except requests.exceptions.RequestException as e:
        print(f"Error: Request failed - {e}")
        return [f"[Error: {e}]"] * len(texts)

    except (KeyError, IndexError, ValueError) as e:
        print(f"Error: Unexpected response format - {e}")
        return ["[Error: Invalid response format]"] * len(texts)
