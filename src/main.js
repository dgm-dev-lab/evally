import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import Aura from '@primevue/themes/aura'
import './style.css'
import App from './App.vue'
import router from './router'

// PrimeVue Components
import Button from 'primevue/button'
import Select from 'primevue/select'
import MultiSelect from 'primevue/multiselect'
import DatePicker from 'primevue/datepicker'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import InputGroup from 'primevue/inputgroup'
import InputGroupAddon from 'primevue/inputgroupaddon'
import Badge from 'primevue/badge'
import OverlayBadge from 'primevue/overlaybadge'
import BadgeDirective from 'primevue/badgedirective'
import Tooltip from 'primevue/tooltip'
import Dialog from 'primevue/dialog'
import Popover from 'primevue/popover'
import Avatar from 'primevue/avatar'
import Divider from 'primevue/divider'
import Drawer from 'primevue/drawer'
import SelectButton from 'primevue/selectbutton'
import ToggleSwitch from 'primevue/toggleswitch'
import Tag from 'primevue/tag'
import InputNumber from 'primevue/inputnumber'
import Menu from 'primevue/menu'
import ConfirmDialog from 'primevue/confirmdialog'
import ConfirmationService from 'primevue/confirmationservice'
import Ripple from 'primevue/ripple'
import StyleClass from 'primevue/styleclass'
import VCalendar from 'v-calendar';
import 'v-calendar/style.css';

const app = createApp(App)

app.use(router)
app.use(VCalendar, {})
app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            prefix: 'p',
            darkModeSelector: '.dark-mode',
            cssLayer: false
        }
    }
})

const EvalliAura = {
    ...Aura,
    semantic: {
        ...Aura.semantic,
        primary: {
            50: '#fef2f3',
            100: '#fde5e7',
            200: '#fbd0d4',
            300: '#f7aeb5',
            400: '#f28490',
            500: '#e95163',
            600: '#BF0C22', // Cor 'detail'
            700: '#800513', // Cor 'secondary'
            800: '#630711',
            900: '#460106', // Cor 'main'
            950: '#2c0003'
        }
    }
}

app.use(PrimeVue, { theme: { preset: EvalliAura } })
app.use(ConfirmationService)

// Register components globally
app.component('Button', Button)
app.component('Select', Select)
app.component('MultiSelect', MultiSelect)
app.component('DatePicker', DatePicker)
app.component('InputText', InputText)
app.component('Textarea', Textarea)
app.component('InputGroup', InputGroup)
app.component('InputGroupAddon', InputGroupAddon)
app.component('Badge', Badge)
app.component('OverlayBadge', OverlayBadge)
app.component('Dialog', Dialog)
app.component('Popover', Popover)
app.component('Avatar', Avatar)
app.component('Divider', Divider)
app.component('Drawer', Drawer)
app.component('SelectButton', SelectButton)
app.component('ToggleSwitch', ToggleSwitch)
app.component('Tag', Tag)
app.component('InputNumber', InputNumber)
app.component('Menu', Menu)
app.component('ConfirmDialog', ConfirmDialog)

// Directives
app.directive('badge', BadgeDirective)
app.directive('tooltip', Tooltip)
app.directive('ripple', Ripple)
app.directive('styleclass', StyleClass)

app.mount('#app')
