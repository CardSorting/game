// AudioWorkletProcessor for Game Boy Advance audio
class GBAAudioProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.bufferSize = 4096;
    this.maxSamples = this.bufferSize << 2;
    this.buffers = [new Float32Array(this.maxSamples), new Float32Array(this.maxSamples)];
    this.sampleMask = this.maxSamples - 1;
    this.outputPointer = 0;
    this.samplePointer = 0;
    this.resampleRatio = 1;
    this.totalSamples = 0;
    this.backup = 0;
    this.masterEnable = true;
    this.masterVolume = 1.0;
    
    // Listen for messages from the main thread
    this.port.onmessage = (event) => {
      const { type, data } = event.data;
      
      switch (type) {
        case 'updateBuffers':
          this.buffers[0].set(data.leftBuffer);
          this.buffers[1].set(data.rightBuffer);
          break;
        case 'updatePointers':
          this.outputPointer = data.outputPointer;
          this.samplePointer = data.samplePointer;
          break;
        case 'updateSettings':
          this.masterEnable = data.masterEnable;
          this.masterVolume = data.masterVolume;
          this.resampleRatio = data.resampleRatio;
          break;
        case 'updateSamplePointer':
          this.samplePointer = data.samplePointer;
          break;
      }
    };
  }

  process(inputs, outputs, parameters) {
    const output = outputs[0];
    const left = output[0];
    const right = output[1];
    
    if (this.masterEnable) {
      let i;
      let o = this.outputPointer;
      
      for (i = 0; i < left.length; ++i, o += this.resampleRatio) {
        if (o >= this.maxSamples) {
          o -= this.maxSamples;
        }
        if ((o | 0) == this.samplePointer) {
          ++this.backup;
          break;
        }
        left[i] = this.buffers[0][o | 0];
        right[i] = this.buffers[1][o | 0];
      }
      
      for (; i < left.length; ++i) {
        left[i] = 0;
        right[i] = 0;
      }
      
      this.outputPointer = o;
      ++this.totalSamples;
    } else {
      for (let i = 0; i < left.length; ++i) {
        left[i] = 0;
        right[i] = 0;
      }
    }
    
    return true;
  }
}

registerProcessor('gba-audio-processor', GBAAudioProcessor);