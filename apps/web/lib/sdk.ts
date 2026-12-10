export const payloadClient = {
  async create(config: any, options: any) {
    console.log("create", config, options);
    return Promise.resolve({
      id: "123",
      url: "https://example.com/image.jpg",
    });
  },
  async update(config: any, options: any) {
    console.log("update", config, options);
    return Promise.resolve({
      id: "123",
      url: "https://example.com/image.jpg",
    });
  },
};
