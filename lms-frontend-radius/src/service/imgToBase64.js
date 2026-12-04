export const ConvertImageToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      resolve(reader.result);
    };

    reader.onerror = (error) => {
      reject(error);
    };

    reader.readAsDataURL(file);
  });
};

export const ExtractBase64String = (dataUrl) => {
  if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:")) {
    throw new Error("Invalid data URL");
  }

  // Split the data URL and get the base64 part
  const base64String = dataUrl.split(",")[1];

  // Check if the base64String exists
  if (!base64String) {
    throw new Error("No base64 string found");
  }

  return base64String;
};

