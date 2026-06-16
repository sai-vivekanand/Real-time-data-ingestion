const Ajv = require('ajv');
const crypto = require('crypto');
const { store } = require('./store');
const schema = require('./schema.json');

const ajv = new Ajv();
const validate = ajv.compile(schema);

function generateETag(data) {
  return crypto.createHash('md5').update(JSON.stringify(data)).digest('hex');
}

// Deep merge function for PATCH operations
function deepMerge(target, source) {
  const result = { ...target };
  
  for (const key in source) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  
  return result;
}

class Controller {
  // Create or update a plan
  async create(req, res) {
    try {
      if (!validate(req.body)) {
        return res.status(400).json({
          error: 'Invalid payload',
          details: validate.errors
        });
      }

      const planId = req.body.objectId;
      const planType = req.body.objectType;
      const result = await store.set(planId, req.body);
      const etag = generateETag(result.data);

      res.setHeader('ETag', etag);
      res.setHeader('Location', `/api/v1/plans/${planId}`);
      res.status(201).json({
        objectId: planId,
        objectType: planType
      });
    } catch (error) {
      res.status(500).json({
        error: 'Internal server error',
        details: error.message
      });
    }
  }

  // Get a plan with conditional read (ETag support)
  async get(req, res) {
    try {
      const { planId } = req.params;
      const ifNoneMatch = req.headers['if-none-match'];

      const plan = await store.get(planId);
      if (!plan) {
        return res.status(404).json({
          error: 'Plan not found'
        });
      }

      const etag = generateETag(plan.data);
      res.setHeader('ETag', etag);

      if (ifNoneMatch && ifNoneMatch === etag) {
        return res.status(304).end(); // Not Modified
      }

      res.status(200).json(plan.data);
    } catch (error) {
      res.status(500).json({
        error: 'Internal server error',
        details: error.message
      });
    }
  }

  // PATCH operation with merge support and conditional write
  async patch(req, res) {
    try {
      const { planId } = req.params;
      const ifMatch = req.headers['if-match'];

      // Get existing plan
      const existingPlan = await store.get(planId);
      if (!existingPlan) {
        return res.status(404).json({
          error: 'Plan not found'
        });
      }

      // Check conditional write (If-Match)
      const currentEtag = generateETag(existingPlan.data);
      if (ifMatch && ifMatch !== currentEtag) {
        return res.status(412).json({
          error: 'Precondition Failed',
          details: 'ETag mismatch - resource has been modified'
        });
      }

      // Validate the patch payload structure (basic validation)
      if (typeof req.body !== 'object' || req.body === null) {
        return res.status(400).json({
          error: 'Invalid patch payload',
          details: 'Patch payload must be a valid JSON object'
        });
      }

      // Merge the patch with existing data
      const mergedData = deepMerge(existingPlan.data, req.body);

      // Validate the merged result against schema
      if (!validate(mergedData)) {
        return res.status(400).json({
          error: 'Invalid merged payload',
          details: validate.errors
        });
      }

      // Store the merged data
      const result = await store.set(planId, mergedData);
      const newEtag = generateETag(result.data);

      res.setHeader('ETag', newEtag);
      res.status(200).json(mergedData);
    } catch (error) {
      res.status(500).json({
        error: 'Internal server error',
        details: error.message
      });
    }
  }

  // Delete a plan with conditional delete support
  async delete(req, res) {
    try {
      const { planId } = req.params;
      const ifMatch = req.headers['if-match'];

      const plan = await store.get(planId);
      if (!plan) {
        return res.status(404).json({
          error: 'Plan not found'
        });
      }

      // Check conditional delete (If-Match)
      if (ifMatch) {
        const currentEtag = generateETag(plan.data);
        if (ifMatch !== currentEtag) {
          return res.status(412).json({
            error: 'Precondition Failed',
            details: 'ETag mismatch - resource has been modified'
          });
        }
      }

      await store.delete(planId);
      res.status(200).json({
        message: 'Plan deleted successfully',
        objectId: planId
      });
    } catch (error) {
      res.status(500).json({
        error: 'Internal server error',
        details: error.message
      });
    }
  }
}

module.exports = new Controller(); 