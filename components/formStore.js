// formStore.js
const formDataStore = {
  userInfo: {},
  uploadedFiles: {},

  setUserInfo(data) {
    this.userInfo = { ...this.userInfo, ...data };
  },

  getUserInfo() {
    return { ...this.userInfo };
  },

  setUploadedFiles(files) {
    for (const key in files) {
      const file = files[key];
      if (file instanceof File) {
        this.uploadedFiles[key] = file;
      }
    }
  },

  getAllData() {
    return {
      ...this.userInfo,
      ...this.uploadedFiles,
    };
  },

  clear() {
    this.userInfo = {};
    this.uploadedFiles = {};
  }
};

export default formDataStore;
