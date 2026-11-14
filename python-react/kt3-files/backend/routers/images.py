import io
import os
import uuid

from fastapi import APIRouter, HTTPException, Request, UploadFile
from PIL import Image

from config import settings
from models.image import ImageOut

router = APIRouter(prefix="/images", tags=["images"])

# список загруженных картинок (в памяти)
uploaded = []


def to_out(item, request):
    base = str(request.base_url).rstrip("/")
    return ImageOut(
        id=item["id"],
        filename=item["filename"],
        width=item["width"],
        height=item["height"],
        original_url=base + "/media/originals/" + item["file"],
        thumbnail_url=base + "/media/thumbnails/" + item["file"],
    )


@router.post("/upload", response_model=ImageOut)
async def upload_image(file: UploadFile, request: Request):
    if file.content_type == "image/png":
        ext = "png"
    elif file.content_type == "image/jpeg":
        ext = "jpg"
    else:
        raise HTTPException(status_code=400, detail="Можно загружать только PNG или JPEG")

    content = await file.read()
    if len(content) > settings.max_file_size:
        mb = settings.max_file_size // 1024 // 1024
        raise HTTPException(status_code=400, detail="Файл больше " + str(mb) + " МБ")

    # TODO: Сделай проверку, что Pillow может открыть файл
    try:
        img = Image.open(io.BytesIO(content))
        img.load()
    except Exception:
        raise HTTPException(status_code=400, detail="Файл не похож на изображение")

    image_id = uuid.uuid4().hex
    name = image_id + "." + ext

    with open(os.path.join(settings.media_dir, "originals", name), "wb") as f:
        f.write(content)

    # thumbnail() сам сохраняет пропорции, просто уменьшает до размера
    thumb = img.copy()
    thumb.thumbnail((settings.thumbnail_size, settings.thumbnail_size))
    if ext == "jpg" and thumb.mode != "RGB":
        thumb = thumb.convert("RGB")
    thumb.save(os.path.join(settings.media_dir, "thumbnails", name))

    item = {
        "id": image_id,
        "filename": file.filename or name,
        "file": name,
        "width": img.width,
        "height": img.height,
    }
    uploaded.append(item)
    return to_out(item, request)


@router.get("", response_model=list[ImageOut])
def list_images(request: Request):
    res = []
    for item in reversed(uploaded):
        res.append(to_out(item, request))
    return res
