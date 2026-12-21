// onnxruntime-common gives float16 tensors the Float16Array type where it exists (Node 24), but
// the native binding of onnxruntime-node 1.21 accepts them only as Uint16Array. It looks for the
// type once, when the process creates its first tensor, so this file has to be imported before
// any engine runs. Without the type, Node 24 behaves like Node 22.
globalThis.Float16Array = undefined;
