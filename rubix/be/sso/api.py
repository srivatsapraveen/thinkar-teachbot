import os, json, base64
from fastapi import FastAPI, Request, Form
from authlib.integrations.starlette_client import OAuth
from fastapi.responses import RedirectResponse
import warnings
warnings.filterwarnings("ignore", category=DeprecationWarning)

oauth = OAuth()

# google
oauth.register(
    name="google",
    client_id=os.getenv("GOOGLE_CLIENT_ID"),
    client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile"},    
)
# microsoft
oauth.register(
    name="microsoft",
    client_id=os.getenv("MICROSOFT_CLIENT_ID"),
    client_secret=os.getenv("MICROSOFT_CLIENT_SECRET"),
    server_metadata_url="https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration",
    #api_base_url="https://graph.microsoft.com/v1.0/",
    client_kwargs={"scope": "openid email profile"},
    #authorize_url="https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
    #access_token_url="https://login.microsoftonline.com/common/oauth2/v2.0/token",
)

# --- patch below, applied once at startup ---
import re
from authlib.oidc.core import CodeIDToken
from authlib.jose.errors import InvalidClaimError

_TENANT_ISS_RE = re.compile(r"^https://login\.microsoftonline\.com/[0-9a-fA-F-]{36}/v2\.0$")

def _patched_validate_iss(self):
    iss = self.get("iss")
    option = self.options.get("iss") if self.options else None
    expected_values = (option or {}).get("values") or []

    # If Microsoft's metadata gave us the templated issuer, accept any
    # well-formed tenant-specific issuer instead of an exact string match.
    if any("{tenantid}" in v for v in expected_values):
        if iss and _TENANT_ISS_RE.match(iss):
            return
        raise InvalidClaimError("iss")

    # Fall back to authlib's normal behavior for non-templated cases
    if expected_values and iss not in expected_values:
        raise InvalidClaimError("iss")

CodeIDToken.validate_iss = _patched_validate_iss

async def sso_request(request: Request,provider:str,base_url:str,redirect_uri:str):
    print ('sso with.....', provider)
    print ('[go:'+os.getenv("GOOGLE_CLIENT_ID")+']')
    print ('[go:'+os.getenv("GOOGLE_CLIENT_SECRET")+']')
    #print ('['+redirect_uri+']')

    print ('[ms:'+os.getenv("MICROSOFT_CLIENT_ID")+']')
    print ('[ms:'+os.getenv("MICROSOFT_CLIENT_SECRET")+']')
    print ('['+redirect_uri+']')
    
    if (provider == 'google'):
        #return await oauth.create_client(provider).authorize_redirect(request, redirect_uri,prompt='login')
        response = await oauth.google.authorize_redirect(request, redirect_uri,prompt='login')
        print("ACTUAL GO REDIRECT URL:", response.headers.get("location"))
    else : # provider = 'microsoft'
        response = await oauth.microsoft.authorize_redirect(request, redirect_uri,prompt='login')
        print("ACTUAL MS REDIRECT URL:", response.headers.get("location"))

    return response 

async def sso_callback(request: Request,provider:str):
    
    try:
    
        if (provider == 'google'):    
            token = await oauth.google.authorize_access_token(request)
            user_info = token.get('userinfo')
            print ('user info from google : ',user_info)
                                                
            if user_info:
                token_data = {
                    "status": "OK",
                    "provider": 'google',
                    "emailid": user_info.get('email'),
                    "username": user_info.get('name')
                }
            else:
                token_data = {
                    "status": "ERR",
                    "message": "Authentication Failed"
                }
                        
        else: #provider == 'microsoft'
            # Parse the token incoming from Microsoft
            token = await oauth.microsoft.authorize_access_token(request)            
            user_info = token.get('userinfo')
            print ('user info from microsoft : ',user_info)
            
            if user_info:
                token_data = {
                    "status": "OK",
                    "provider": 'google',
                    "emailid": user_info.get('email') or user_info.get('preferred_username'),
                    "username": user_info.get('name')
                }
            else:
                token_data = {
                    "status": "ERR",
                    "message": "Authentication Failed"
                }

    except Exception as e:
        token_data = {
            "status": "ERR",
            "message": str(e)
        }
    except OAuthError as e:
        token_data = {
            "status": "ERR",
            "message": "SSO Error: " + str(e)
        }

    encoded = base64.urlsafe_b64encode(json.dumps(token_data).encode()).decode()
    return RedirectResponse(f"/#token={encoded}")    
