class ConflictError extends Error {
  constructor(message) {
    super(message);
    this.name = "ConflictError";
    this.status = 409;
  }
}

class NotFoundError extends Error {
  constructor(message) {
    super(message);
    this.name = "NotFoundError";
    this.status = 404;
  }
}

class DependencyError extends Error {
  constructor(message) {
    super(message);
    this.name = "DependencyError";
    this.status = 409;
  }
}

class FileSaveError extends Error {
  constructor(message) {
    super(message);
    this.name = "FileSaveError";
    this.status = 409;
  }
}

export { ConflictError, NotFoundError, DependencyError, FileSaveError };
