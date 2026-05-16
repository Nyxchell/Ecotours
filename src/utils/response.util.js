export const buildResponse = (status, message, data, meta = {}) => {
    return {
        status,
        message,
        data,
        meta
    }
}