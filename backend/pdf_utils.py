from pdf2image import convert_from_path
import pytesseract
from langchain_core.documents import Document
from vector_store import store_vectors

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

def process_pdf(file_path, collection_name=None):

    images = convert_from_path(
        file_path,
        poppler_path=r"C:\poppler\poppler-25.12.0\Library\bin"
    )

    docs = []

    for img in images:
        text = pytesseract.image_to_string(img)

        if text.strip(): 
            docs.append(Document(page_content=text))

    store_vectors(docs, collection_name)

    return docs







# from pdf2image import convert_from_path
# import pytesseract
# from langchain_core.documents import Document
# from vector_store import store_vectors
# import os
# from PyPDF2 import PdfReader

# pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

# def chunk_text(text, chunk_size=1000, overlap=200):
#     """
#     Splits text into chunks of chunk_size characters with optional overlap.
#     """
#     chunks = []
#     start = 0
#     text_length = len(text)

#     while start < text_length:
#         end = start + chunk_size
#         chunk = text[start:end]
#         chunks.append(chunk)
#         start = end - overlap  # overlap ensures context is preserved

#     return chunks

# # def process_pdf(file_path, chunk_size=400):
# #     # Convert PDF to images
# #     images = convert_from_path(
# #         file_path,
# #         poppler_path=r"C:\poppler\poppler-25.12.0\Library\bin"
# #     )

# #     docs = []

# #     for img in images:
# #         text = pytesseract.image_to_string(img)
# #         if text.strip():
# #             text_chunks = chunk_text(text, chunk_size=chunk_size, overlap=80)
# #             for chunk in text_chunks:
# #                 docs.append(Document(page_content=chunk))

# #     store_vectors(docs)
# #     return docs

# from PyPDF2 import PdfReader
# from langchain_core.documents import Document
# from vector_store import store_vectors

# def process_pdf(file_path, chunk_size=400):
#     reader = PdfReader(file_path)
#     docs = []

#     for page in reader.pages:
#         text = page.extract_text()
#         if text:
#             chunks = chunk_text(text, chunk_size=400, overlap=80)
#             for chunk in chunks:
#                 docs.append(Document(page_content=chunk))

#     store_vectors(docs)
#     return docs