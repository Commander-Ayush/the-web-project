// Uses the same Cloudinary cloud & unsigned upload preset as Secure-Vista.
// Uploads happen directly from the admin browser; the backend stores only
// the returned secure_url string in MySQL.
const CLOUDINARY_CLOUD_NAME = "do6v2ghbb";
const CLOUDINARY_UPLOAD_PRESET = "lawnmovers";

async function uploadImageToCloudinary(file) {
  if (!file) throw new Error("No image file selected.");

  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: fd
  });

  if (!res.ok) {
    let msg = "Cloudinary image upload failed — please try again.";
    try {
      const errBody = await res.json();
      if (errBody?.error?.message) msg = errBody.error.message;
    } catch (_) { /* ignore */ }
    throw new Error(msg);
  }

  const data = await res.json();
  return data.secure_url;
}
