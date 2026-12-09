from fastapi import Request,Body, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import datetime as dt
import uuid, os
from openai import AzureOpenAI
import requests

AZURE_OPENAI_ENDPOINT="https://demo02.openai.azure.com/"
AZURE_OPENAI_KEY="226f5abdce4d4613b7ddd6f8fb587596"

# azure_endpoint_info = os.getenv("azure_endpoint_info")
# api_key_info=os.getenv("api_key_info")

azure_endpoint_info = AZURE_OPENAI_ENDPOINT
api_key_info=AZURE_OPENAI_KEY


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
      api_version="2023-05-15"
    )

    msg_body = ''
    if ('pre_prompt' in q) : msg_body = q['pre_prompt']
    if ('q' in q) : msg_body += q['q']
    if ('post_prompt' in q) : msg_body += q['post_prompt']
    
    msg_body=[{"role": "user","content": msg_body}]
        
    #print ('MSG BODY : ', msg_body)
    #completion = openai.ChatCompletion.create(model="gpt-3.5-turbo",messages=msg_body)
    #
    #print (m)
    completion = client.chat.completions.create(
        #model="qna", # model = "deployment_name".
        model="qna",
        messages=msg_body
    )
    #print (completion)
    resp = completion.choices[0].message.content
    #print('RESP CONTENT : ', resp)    
    return  resp
    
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
    print(response)

    #print(json.dumps(response, sort_keys=True, ensure_ascii=False, indent=4, separators=(',', ': ')))
    resp_text = response[0]['translations'][0]['text']
    return resp_text    
    
def translate_a_quiz(from_lang, to_lang, j_quiz):
    
    #https://learn.microsoft.com/en-us/azure/ai-services/translator/reference/v3-0-translate
    print ('j-quiz inside is : ', j_quiz)

    x_quiz = []
    for q in j_quiz:
        x_quiz.append({'Text':q['question']})
        for o in q['options']:
            x_quiz.append({'Text':o})
        x_quiz.append({'Text':q['answer']})
    
    path = '/translate'
    constructed_url = endpoint + path

    params = {
        'api-version': '3.0',
        'from': from_lang,
        'to': to_lang
    }

    headers = {
        'Ocp-Apim-Subscription-Key': az_translation_api_key,
        # location required if you're using a multi-service or regional (not global) resource.
        'Ocp-Apim-Subscription-Region': location,
        'Content-type': 'application/json',
        'X-ClientTraceId': str(uuid.uuid4())
    }
    
    body = x_quiz
    print ('x-quiz is : ',x_quiz)
    #print ('DEBUG INFO : ', constructed_url,params, headers,body)
    request = requests.post(constructed_url, params=params, headers=headers, json=body)
    resp_text = request.json()

    print ('resp_text is : ',resp_text)
    ctr = 0
    k_quiz = []
    k = {}

    for t in resp_text:
        ctr += 1
        #print (ctr, k)
        if (ctr == 1):
            k['question'] = t['translations'][0]['text']
            k['options'] = []
        if (ctr > 1 and ctr < 6):
            k['options'].append(t['translations'][0]['text']) 
        if (ctr == 6):
            k['answer'] = t['translations'][0]['text']
            #kj = {k}
            #print (k)
            k_quiz.append(k)
            ctr = 0
            k = {}

    print ('k-quiz is now : ',k_quiz)
    return k_quiz            