const {
  listBatches,
  createBatch,
  sendError,
  validateBatchPayload
} = require("./_db");

module.exports = async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const batches = await listBatches();
      return res.status(200).json(batches);
    }

    if (req.method === "POST") {
      const validationError = validateBatchPayload(req.body);
      if (validationError) {
        return sendError(res, 400, validationError);
      }

      const batch = await createBatch(req.body);
      return res.status(201).json(batch);
    }

    res.setHeader("Allow", "GET, POST");
    return sendError(res, 405, "Method not allowed");
  } catch (error) {
    console.error("Batches API error:", error);
    return sendError(res, 500, "Failed to process batches request");
  }
};
