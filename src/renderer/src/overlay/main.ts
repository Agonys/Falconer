import '@renderer/app.css';
import './overlay.css';

import { mount } from 'svelte';
import Overlay from './Overlay.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('No #app element');

mount(Overlay, { target });
