---
'@tanstack/form-core': patch
---

Make the deep equality check behind dirty and default-value tracking linear in the number of keys. It looked up every key of one side in the key list of the other, so comparing a long array or a wide object took quadratic time. After an edit near the end of a 14,000-item array field, every later change anywhere in the form re-ran that comparison and took over half a second. The result of the comparison is unchanged.
