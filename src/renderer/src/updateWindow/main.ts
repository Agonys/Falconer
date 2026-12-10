import '@renderer/app.css';

import { mount } from 'svelte';
import UpdateWindow from './UpdateWindow.svelte';

const target = document.getElementById('app');
if (!target) throw new Error('No #app element');

mount(UpdateWindow, { target });
