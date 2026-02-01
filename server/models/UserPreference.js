const mongoose = require('mongoose');

const userPreferenceSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    theme: {
        type: String,
        enum: ['light', 'dark', 'auto'],
        default: 'dark',
    },
    settings: {
        language: {
            type: String,
            default: 'en',
        },
        notifications: {
            type: Boolean,
            default: true,
        },
        autoSave: {
            type: Boolean,
            default: true,
        },
        aiModel: {
            type: String,
            default: 'gemini-pro',
        },
        temperature: {
            type: Number,
            default: 0.7,
            min: 0,
            max: 2,
        },
    },
    integrations: {
        google: {
            enabled: {
                type: Boolean,
                default: false,
            },
            accessToken: String,
            refreshToken: String,
            expiresAt: Date,
        },
        n8n: {
            enabled: {
                type: Boolean,
                default: false,
            },
            apiUrl: String,
            apiKey: String,
        },
    },
    customPrompts: [{
        name: String,
        prompt: String,
        category: String,
    }],
}, {
    timestamps: true,
});

// Instance methods
userPreferenceSchema.methods.updateTheme = function (theme) {
    this.theme = theme;
    return this.save();
};

userPreferenceSchema.methods.updateSettings = function (settings) {
    this.settings = { ...this.settings, ...settings };
    return this.save();
};

userPreferenceSchema.methods.addCustomPrompt = function (name, prompt, category = 'general') {
    this.customPrompts.push({ name, prompt, category });
    return this.save();
};

// Static methods
userPreferenceSchema.statics.findOrCreate = async function (userId) {
    let preference = await this.findOne({ userId });
    if (!preference) {
        preference = await this.create({ userId });
    }
    return preference;
};

const UserPreference = mongoose.model('UserPreference', userPreferenceSchema);

module.exports = UserPreference;
