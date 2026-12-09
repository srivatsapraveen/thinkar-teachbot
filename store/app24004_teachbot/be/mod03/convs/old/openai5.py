from fastapi import Request,Body, HTTPException, status
from fastapi.encoders import jsonable_encoder
from typing import List
import datetime as dt
import uuid, os
from openai import AzureOpenAI
import requests

AZURE_OPENAI_ENDPOINT="https://demo02.openai.azure.com/"
AZURE_OPENAI_KEY="226f5abdce4d4613b7ddd6f8fb587596"

azure_endpoint_info = AZURE_OPENAI_ENDPOINT
api_key_info=AZURE_OPENAI_KEY

async def call_prompt(q):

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
    
        