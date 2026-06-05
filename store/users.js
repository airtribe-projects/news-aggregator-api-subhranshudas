/**
 * UserStore is an in-memory store for user data, keyed by email.
 * Abstracts the native Map to provide a simple API for user management.
 * (prod will be a DB)
 *
 * @typedef {Object} User
 * @property {string} name
 * @property {string} email
 * @property {string} password - bcrypt hashed
 * @property {string[]} preferences
 */

class UserStore {
    #store = new Map();

    /**
     * Retrieve a user by email.
     * @param {string} email
     * @returns {User | undefined}
     */
    get(email) {
        return this.#store.get(email);
    }

    /**
     * Save a new user.
     * @param {string} email
     * @param {User} user
     */
    set(email, user) {
        this.#store.set(email, user);
    }

    /**
     * Partially update an existing user by merging data into the current record.
     * @param {string} email
     * @param {Partial<User>} data
     * @returns {boolean} false if user not found
     */
    update(email, data) {
        const user = this.#store.get(email);
        if (!user) return false;
        this.#store.set(email, { ...user, ...data });
        return true;
    }

    /**
     * Check if a user exists by email.
     * @param {string} email
     * @returns {boolean}
     */
    has(email) {
        return this.#store.has(email);
    }

    /**
     * Number of users in the store.
     * @type {number}
     */
    get size() {
        return this.#store.size;
    }

    /**
     * Iterate over all users.
     * @param {function(User, string): void} callback
     */
    forEach(callback) {
        this.#store.forEach(callback);
    }

    /**
     * Pretty-print the store to stdout. Passwords are masked.
     */
    log() {
        console.log('\n--- User Store ---');
        if (this.#store.size === 0) {
            console.log('(empty)');
        } else {
            this.#store.forEach((user) => {
                console.log(JSON.stringify({ ...user, password: '********' }, null, 2));
            });
        }
        console.log('------------------\n');
    }
}

module.exports = new UserStore();
