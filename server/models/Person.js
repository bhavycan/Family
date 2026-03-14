import mongoose from 'mongoose'

const bilingualField = {
  gu: { type: String, default: '' },
  en: { type: String, default: '' },
}

const personSchema = new mongoose.Schema({
  id:       { type: String, required: true, unique: true },
  parentId: { type: String, default: null },
  order:    { type: Number, default: 0 },
  name:     bilingualField,
  gender:   { type: String, enum: ['male', 'female'], required: true },
  spouse:   bilingualField,
  note:     bilingualField,
  isRoot:   { type: Boolean, default: false },
}, { versionKey: false, id: false })

export default mongoose.model('Person', personSchema)
