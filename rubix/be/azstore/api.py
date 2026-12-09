from fastapi import FastAPI, Request,
from dotenv import load_dotenv

from azure.storage.blob import BlobServiceClient, ContentSettings, generate_blob_sas, BlobSasPermissions
account_name=os.getenv("account_name")
account_key=os.getenv("account_key")
AZURE_STORAGE_CONNECTION_STRING ="DefaultEndpointsProtocol=https;AccountName="+account_name+";AccountKey="+account_key

PUB_CONTAINER_NAME = "public"
PVT_CONTAINER_NAME = "private"

def upload_file(file: UploadFile, acc_type:str):
    #acc_type is either PUB or PVT
    if (acc_type == 'PVT'): folder = PVT_CONTAINER_NAME
    else : folder = PVT_CONTAINER_NAME
    
    print('file...',file)
    print ('TRYING TO UPLOAD File....')
    try:
        blob_service_client = BlobServiceClient.from_connection_string(AZURE_STORAGE_CONNECTION_STRING)
        # Determine file extension and MIME type
        print('filenames ',file.filename)
        file_extension = file.filename.split('.')[1].lower()
        # mime_type = mimetypes.guess_type(file.filename)[0]
        print('exts',file_extension)
        
        if file_extension in ['mp4', 'avi', 'mov', 'wmv']:
            content_type = 'video/mp4'
        elif file_extension in ['jpg', 'jpeg', 'png', 'gif']:
            content_type = 'image/jpeg'            
        elif file_extension in ['pdf']:
            content_type = 'application/pdf'
        elif file_extension == 'md':
            content_type = 'text/markdown'
        else:
            return {"error": "Unsupported file type"}
          
        blob_client = blob_service_client.get_blob_client(container=folder, blob=file.filename)

        # Upload the video file to Azure Blob Storage
        blob_client.upload_blob(
            file.file, 
            content_settings=ContentSettings(content_type=content_type), 
            overwrite=True
        )

        blob_url = blob_client.url
        return {'success':'Y',"message": f"File '{file.filename}' uploaded successfully!", 'blob_url':blob_url}

    except Exception as e:
        print('error',e)
        return {"error": str(e)}