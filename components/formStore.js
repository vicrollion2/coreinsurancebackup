const LOCAL_STORAGE_KEY_MULTI_STEP = 'multiStepFormData';

const formDataStore = {
  userInfo: {},
  uploadedFiles: {},

  // --- Initialize store from localStorage ---
  init() {
    if (typeof window !== 'undefined') {
      try {
        const savedData = localStorage.getItem(LOCAL_STORAGE_KEY_MULTI_STEP);
        if (savedData) {
          const parsed = JSON.parse(savedData);
          if (parsed.userInfo) this.userInfo = parsed.userInfo;
          if (parsed.uploadedFiles) this.uploadedFiles = parsed.uploadedFiles;
          console.log('✅ formDataStore loaded from localStorage:', parsed);
        }
      } catch (error) {
        console.error('❌ Error loading formDataStore from localStorage:', error);
        localStorage.removeItem(LOCAL_STORAGE_KEY_MULTI_STEP);
      }
    }
  },

  // --- Save current state to localStorage ---
  saveToLocalStorage() {
    if (typeof window !== 'undefined') {
      try {
        const dataToStore = {
          userInfo: this.userInfo,
          uploadedFiles: {},
        };

        // Only store file metadata (not actual File objects)
        for (const key in this.uploadedFiles) {
          const file = this.uploadedFiles[key];
          if (file instanceof File) {
            dataToStore.uploadedFiles[key] = {
              name: file.name,
              size: file.size,
              type: file.type,
              lastModified: file.lastModified,
            };
          }
        }

        localStorage.setItem(LOCAL_STORAGE_KEY_MULTI_STEP, JSON.stringify(dataToStore));
        console.log('💾 formDataStore saved to localStorage:', dataToStore);
      } catch (error) {
        console.error('❌ Error saving formDataStore:', error);
      }
    }
  },

  setUserInfo(data) {
    this.userInfo = { ...this.userInfo, ...data };
    this.saveToLocalStorage();
  },

  getUserInfo() {
    return { ...this.userInfo };
  },

  setUploadedFiles(files) {
    for (const key in files) {
      const file = files[key];
      if (file instanceof File) {
        this.uploadedFiles[key] = file;
      } else {
        delete this.uploadedFiles[key];
      }
    }
    this.saveToLocalStorage();
  },

  getUploadedFiles() {
    return { ...this.uploadedFiles };
  },

  getAllData() {
    return {
      userInfo: this.userInfo,
      uploadedFiles: this.uploadedFiles,
    };
  },

  clear() {
    this.userInfo = {};
    this.uploadedFiles = {};
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOCAL_STORAGE_KEY_MULTI_STEP);
    }
    console.log('🧹 formDataStore cleared.');
  },

  hasInitialFormFilled() {
    const d = this.userInfo;
    return (
      d.email?.trim() &&
      d.phone?.trim() &&
      d.firstName?.trim() &&
      d.lastName?.trim() &&
      d.password?.trim()
    );
  }
};

// Initialize once when imported
formDataStore.init();

export default formDataStore;
