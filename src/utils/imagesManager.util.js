import fs from "fs";
import { fileTypeFromBuffer } from "file-type";

const IMAGE_FOLDER = "./images";

const imagesManager = {
  ensureFolderExists: () => {
    if (!fs.existsSync(IMAGE_FOLDER)) {
      fs.mkdirSync(IMAGE_FOLDER);
    }
  },

  getImage: async (imagePath) => {
    imagesManager.ensureFolderExists();
    const filePath = imagePath;

    if (!fs.existsSync(filePath)) {
      throw new Error("Image not found");
    }

    const file = fs.readFileSync(filePath);
    const fileType = await fileTypeFromBuffer(file);

    console.log(fileType);

    return { file, fileType };
  },

  saveImage: (image) => {
    imagesManager.ensureFolderExists();
    const fileType = image.mimetype.split("/")[1];
    let filePath = IMAGE_FOLDER + "/" + Date.now() + "." + fileType;
    let i = 1;
    while (fs.existsSync(filePath)) {
      filePath = filePath.split(".")[0] + "_" + i + "." + fileType;
      i++;
    }

    image.mv(filePath);

    return filePath;
  },

  deleteImage: (imagePath) => {
    imagesManager.ensureFolderExists();
    const filePath = imagePath;

    if (!fs.existsSync(filePath)) {
      throw new Error("Image not found");
    }

    fs.unlinkSync(filePath);

    return imagePath;
  },
};

export default imagesManager;
