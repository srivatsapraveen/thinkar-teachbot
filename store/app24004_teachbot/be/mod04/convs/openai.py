from fastapi import Request,Body, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import datetime as dt
import uuid, os
from openai import AzureOpenAI
import requests
import base64
import re
import mimetypes
from io import BytesIO

azure_endpoint_info = os.getenv("AZURE_OPENAI_ENDPOINT")
api_key_info=os.getenv("AZURE_OPENAI_KEY")

az_translation_api_key = os.getenv("AZ_TRANSLATION_KEY")
endpoint = "https://api.cognitive.microsofttranslator.com"
location = "centralindia"


async def complete_a_prompt(q):
    #print (openai.api_key)
    #if (openai.api_key == None):
    #    #openai.api_key = request.app.openai_api_key
    #    openai.api_key = openai_api_key

    client = AzureOpenAI(
      azure_endpoint = azure_endpoint_info, 
      api_key=api_key_info,  
      api_version="2024-12-01-preview"
    )
    # raw_image=q['image'] 
    # base64_image = base64.b64encode(raw_image).decode("utf-8")
    # base64_image = base64.b64encode(raw_image.encode("utf-8")).decode("utf-8")
    msg_body = ''
    
    if ('image' in q and q['image'] !=  None):
        base64_str = q['image']  # Should be a base64-encoded JPEG string
        image_data_url = build_data_url_from_base64(base64_str, mime_type="image/jpeg")   
        
        msg_body = [
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": q['pre_prompt'] + q['q'] + q['post_prompt']},                        
                        {"type": "image_url", "image_url": {"url": image_data_url} }
                        # {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{base64_str}"} }
                    ]
                }
            ]        
    else : 
        if ('pre_prompt' in q) : msg_body = q['pre_prompt']
        if ('q' in q) : msg_body += q['q']
        if ('post_prompt' in q) : msg_body += q['post_prompt']
    
        msg_body=[{"role": "user","content": msg_body}]
    
        
    print ('MSG BODY : ', msg_body)
    #completion = openai.ChatCompletion.create(model="gpt-3.5-turbo",messages=msg_body)
    #
    #print (m)
    completion = client.chat.completions.create(
        #model="rubix-v4o",        
        # model="qna",
        #response_format={ "type": "json_object" },
        model="rubix-o4-mini",
        messages=msg_body
    )
    #print (completion)
    resp = completion.choices[0].message.content
    print('RESP CONTENT : ', resp)    
    return  resp

def build_data_url_from_base64(base64_str, mime_type="image/jpeg"):
    # Strip off any prefix like "data:image/jpeg;base64," if present
    match = re.match(r"^data:(.*?);base64,(.*)$", base64_str)
    if match:
        mime_type = match.group(1)
        base64_str = match.group(2)

    # Ensure it's a clean base64 string
    base64_str = base64_str.strip()

    # Construct data URL
    return f"data:{mime_type};base64,{base64_str}"

'''    
def translate_a_text(j_txt):
    #j_txt = jsonable_encoder(p_txt)
    #j_txt['txt_body'] = 'So, to quote you, you said : ' + j_txt['txt_body']
    #print (j_txt)
    
    path = '/translate'
    constructed_url = endpoint + path

    params = {
        'api-version': '3.0',
        'from': j_txt['from_lang'],
        'to': j_txt['to_lang']
    }

    headers = {
        'Ocp-Apim-Subscription-Key': az_translation_api_key,
        # location required if you're using a multi-service or regional (not global) resource.
        'Ocp-Apim-Subscription-Region': location,
        'Content-type': 'application/json',
        'X-ClientTraceId': str(uuid.uuid4())
    }
    
    body = [{'text': j_txt['txt_body']}]

    print ('DEBUG INFO : ', constructed_url,params, headers,body)
    request = requests.post(constructed_url, params=params, headers=headers, json=body)
    response = request.json()
    print("RAW response:", response)

    #print(json.dumps(response, sort_keys=True, ensure_ascii=False, indent=4, separators=(',', ': ')))
    resp_text = response[0]['translations'][0]['text']
    return resp_text    
    

    


#not working
async def complete_a_prompt(q):
    client = AzureOpenAI(
        azure_endpoint=azure_endpoint_info,
        api_key=api_key_info,
        api_version="2023-05-15"
    )

    # Construct base text prompt
    msg_body = []

    # Add text part
    if 'pre_prompt' in q: msg_body.append({"role": "user", "content": q['pre_prompt']})
    if 'q' in q: msg_body[-1]["content"] += q['q']
    if 'post_prompt' in q: msg_body[-1]["content"] += q['post_prompt']

    # If image is passed (assume local image path exists)
    if "image_path" in q:
        image_url = f"data:image/png;base64,{base64.b64encode(open(q['image_path'], 'rb').read()).decode()}"
        msg_body = [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": q['pre_prompt'] + q['q'] + q['post_prompt']},
                    {"type": "image_url", "image_url": {"url": image_url}},
                ]
            }
        ]


    # Call Azure OpenAI
    completion = client.chat.completions.create(
    model="gpt-4-vision",  # Use your actual deployment name here
    messages=msg_body,
    max_tokens=1000
    )


    resp = completion.choices[0].message.content
    return resp
    
'''