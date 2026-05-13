class ApiFunctionality {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }

  // Search functionality
  search() {
    const keyword = this.queryString.keyword
      ? {
          name: {
            $regex: this.queryString.keyword,
            $options: "i",
          },
          /// TODO: Add search functionality here for multiple fields
          // $or: [
          //   {
          //     name: {
          //       $regex: this.queryString.keyword,
          //       $options: "i",
          //     },
          //   },
          //   {
          //     description: {
          //       $regex: this.queryString.keyword,
          //       $options: "i",
          //     },
          //   },
          // ],
        }
      : {};
    // console.log(keyword);

    this.query = this.query.find({ ...keyword });
    return this;
  }

  // Filter functionality
  filter() {
    const queryCopy = { ...this.queryString };
    // console.log(queryCopy);
    const removeFields = ["keyword", "page", "limit"];
    removeFields.forEach((key) => delete queryCopy[key]);
    // console.log(queryCopy);

    this.query = this.query.find(queryCopy);
    return this;
  }

  // Pagination functionality
  pagination(resultPerPage) {
    const currentPage = Number(this.queryString.page) || 1;
    const skip = resultPerPage * (currentPage - 1);
    this.query = this.query.limit(resultPerPage).skip(skip);
    return this;
  }
}

export default ApiFunctionality;
