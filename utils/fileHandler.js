const fs = require('fs').promises;
const path = require('path');

class FileHandler {
  constructor(dataDir = './data') {
    this.dataDir = dataDir;
  }

  /**
   * Read JSON file
   * @param {string} filename - Name of the JSON file
   * @returns {Promise<Array>} Parsed JSON data
   */
  async readJSON(filename) {
    try {
      const filePath = path.join(this.dataDir, filename);
      const data = await fs.readFile(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      if (error.code === 'ENOENT') {
        // File doesn't exist, return empty array
        return [];
      }
      throw error;
    }
  }

  /**
   * Write JSON file
   * @param {string} filename - Name of the JSON file
   * @param {Array|Object} data - Data to write
   * @returns {Promise<boolean>}
   */
  async writeJSON(filename, data) {
    try {
      const filePath = path.join(this.dataDir, filename);
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
      return true;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Add item to JSON array
   * @param {string} filename - Name of the JSON file
   * @param {Object} item - Item to add
   * @returns {Promise<Object>} Added item
   */
  async addItem(filename, item) {
    const data = await this.readJSON(filename);
    data.push(item);
    await this.writeJSON(filename, data);
    return item;
  }

  /**
   * Update item in JSON array
   * @param {string} filename - Name of the JSON file
   * @param {string} id - ID of item to update
   * @param {Object} updates - Fields to update
   * @returns {Promise<Object>} Updated item
   */
  async updateItem(filename, id, updates) {
    const data = await this.readJSON(filename);
    const index = data.findIndex(item => item.id === id);
    
    if (index === -1) {
      throw new Error('Item not found');
    }
    
    data[index] = { ...data[index], ...updates };
    await this.writeJSON(filename, data);
    return data[index];
  }

  /**
   * Delete item from JSON array
   * @param {string} filename - Name of the JSON file
   * @param {string} id - ID of item to delete
   * @returns {Promise<boolean>}
   */
  async deleteItem(filename, id) {
    const data = await this.readJSON(filename);
    const filtered = data.filter(item => item.id !== id);
    await this.writeJSON(filename, filtered);
    return true;
  }

  /**
   * Find item by ID
   * @param {string} filename - Name of the JSON file
   * @param {string} id - ID to search for
   * @returns {Promise<Object|undefined>} Found item
   */
  async findById(filename, id) {
    const data = await this.readJSON(filename);
    return data.find(item => item.id === id);
  }

  /**
   * Find items by criteria
   * @param {string} filename - Name of the JSON file
   * @param {Object} criteria - Search criteria
   * @returns {Promise<Array>} Matching items
   */
  async findBy(filename, criteria) {
    const data = await this.readJSON(filename);
    return data.filter(item => {
      return Object.keys(criteria).every(key => item[key] === criteria[key]);
    });
  }

  /**
   * Find one item by criteria
   * @param {string} filename - Name of the JSON file
   * @param {Object} criteria - Search criteria
   * @returns {Promise<Object|undefined>} First matching item
   */
  async findOne(filename, criteria) {
    const data = await this.readJSON(filename);
    return data.find(item => {
      return Object.keys(criteria).every(key => item[key] === criteria[key]);
    });
  }
}

module.exports = new FileHandler();
