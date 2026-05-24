/** Request a smaller Cloudinary delivery URL to speed up detail/list images. */
export function cloudinaryThumbnail(url: string, width = 320): string {
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }

  const [prefix, suffix] = url.split("/upload/");
  if (!suffix || suffix.includes("w_")) {
    return url;
  }

  return `${prefix}/upload/w_${width},h_${width},c_fill,f_auto,q_auto/${suffix}`;
}
