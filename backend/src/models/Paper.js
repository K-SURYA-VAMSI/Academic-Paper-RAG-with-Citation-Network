const mongoose = require('mongoose');

const paperSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [500, 'Title cannot be more than 500 characters']
  },
  abstract: {
    type: String,
    required: [true, 'Please add an abstract'],
    trim: true
  },
  authors: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      trim: true
    },
    institution: {
      type: String,
      trim: true
    },
    orcid: {
      type: String,
      trim: true
    }
  }],
  keywords: [{
    type: String,
    trim: true
  }],
  doi: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  arxivId: {
    type: String,
    unique: true,
    sparse: true,
    trim: true
  },
  publicationDate: {
    type: Date
  },
  journal: {
    name: {
      type: String,
      trim: true
    },
    issn: {
      type: String,
      trim: true
    },
    impactFactor: {
      type: Number
    }
  },
  conference: {
    name: {
      type: String,
      trim: true
    },
    location: {
      type: String,
      trim: true
    },
    date: {
      type: Date
    }
  },
  content: {
    fullText: {
      type: String,
      required: true
    },
    sections: [{
      title: {
        type: String,
        trim: true
      },
      content: {
        type: String
      },
      pageNumber: {
        type: Number
      }
    }]
  },
  citations: {
    references: [{
      title: {
        type: String,
        trim: true
      },
      authors: [{
        type: String,
        trim: true
      }],
      doi: {
        type: String,
        trim: true
      },
      year: {
        type: Number
      },
      journal: {
        type: String,
        trim: true
      },
      paperId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Paper'
      }
    }],
    citedBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Paper'
    }]
  },
  embeddings: {
    title: {
      type: [Number],
      default: []
    },
    abstract: {
      type: [Number],
      default: []
    },
    fullText: {
      type: [Number],
      default: []
    }
  },
  metrics: {
    citationCount: {
      type: Number,
      default: 0
    },
    impactScore: {
      type: Number,
      default: 0
    },
    centralityScore: {
      type: Number,
      default: 0
    },
    hIndex: {
      type: Number,
      default: 0
    }
  },
  researchArea: {
    primary: {
      type: String,
      trim: true
    },
    secondary: [{
      type: String,
      trim: true
    }]
  },
  fileInfo: {
    originalName: {
      type: String
    },
    filePath: {
      type: String
    },
    fileSize: {
      type: Number
    },
    mimeType: {
      type: String
    }
  },
  processingStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  indexedAt: {
    type: Date
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for search
paperSchema.index({ title: 'text', abstract: 'text', 'authors.name': 'text', keywords: 'text' });
paperSchema.index({ 'researchArea.primary': 1 });
paperSchema.index({ publicationDate: -1 });
paperSchema.index({ 'metrics.citationCount': -1 });
paperSchema.index({ 'metrics.impactScore': -1 });

// Virtual for citation network
paperSchema.virtual('citationNetwork').get(function() {
  return {
    id: this._id,
    title: this.title,
    authors: this.authors.map(a => a.name),
    citations: this.citations.references.length,
    citedBy: this.citations.citedBy.length,
    impactScore: this.metrics.impactScore
  };
});

// Ensure virtual fields are serialized
paperSchema.set('toJSON', { virtuals: true });
paperSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Paper', paperSchema); 