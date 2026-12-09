<!-- src\components\layout\TabGridLayout.vue -->

<script setup>
import { computed } from 'vue'
 
 
 

// =====================================================

const formFields = [
  { key: 'ShipmentNo', label: 'ShipmentNo', type: 'text', readonly: true, minWidth: '130px', maxWidth: '150px' },
  { key: 'ShipmentDescription', label: 'ShipmentDescription', type: 'text', minWidth: '180px' },
  {
    key: 'project',
    label: 'Project Name',
    type: 'autocomplete',
    items: ['Lombok CFSPP FTP-2', 'PKT Soda Ash Pkg B', 'NPK PKC Cikampek','ii'],
    minWidth: '200px'
  },
  {
    key: 'incoterm',
    label: 'Incoterm',
    type: 'select',
    items: ['EXW', 'FCA', 'FOB', 'CFR', 'CIF', 'DDP'],
    minWidth: '120px',
    maxWidth: '140px'
  },
  { key: 'eta', label: 'Estimated Arrival (ETA)', type: 'date', minWidth: '160px' },
  {
    key: 'status',
    label: 'Shipment Status',
    type: 'select',
    items: ['Booked', 'In Transit', 'Customs Clearance', 'Delivered'],
    minWidth: '170px'
  },
  { key: 'remarks', label: 'Cargo Remarks', type: 'text', minWidth: '240px' },
  { key: 'isPriority', label: 'Priority Cargo', type: 'switch', minWidth: '140px', maxWidth: '160px' }
]

//====================================================


// =====================================================
// PROPS
// =====================================================

const props = defineProps({
    matrix: {
        type: Array,
        default: () => []
    },

    scheme: {
        type: Array,
        default: () => []
    },

    item: {
        type: Object,
        default: () => ({})
    }
})

const emit = defineEmits([
    'update:item'
])

// =====================================================
// SCHEME LOOKUP
// =====================================================

const schemeMap = computed(() => {
    return new Map(
        props.scheme.map(field => [
            field.fieldID,
            field
        ])
    )
})

// =====================================================
// DROPDOWN OPTIONS
// =====================================================

function getOptions(field) {
    const source = field?.dropdownSource

    if (Array.isArray(source)) {
        return source
    }

    return []
}

// =====================================================
// VALUE HANDLER
// =====================================================

function updateValue(fieldID, value) {
    emit('update:item', {
        ...props.item,
        [fieldID]: value
    })
}

// =====================================================
// GRID PARSER
// =====================================================

const gridRows = computed(() => {

    if (!Array.isArray(props.matrix)) return []

    const columnCount = Math.max(
        0,
        ...props.matrix.map(row =>
            Array.isArray(row) ? row.length : 0
        )
    )

    return props.matrix.map((row, rowIndex) => {

        const cells = Array.from(
            { length: columnCount },
            (_, i) => row?.[i] ?? ''
        )

        const result = []

        let i = 0

        while (i < columnCount) {

            const fieldID = cells[i]

            // Explicit blank
            if (fieldID === '#blank') {
                result.push({
                    type: 'blank',
                    colSpan: 1
                })

                i++
                continue
            }

            // Empty cell
            if (fieldID === '' || fieldID === null) {
                result.push({
                    type: 'blank',
                    colSpan: 1
                })

                i++
                continue
            }

            // Find colspan
            let next = i + 1

            while (
                next < columnCount &&
                cells[next] === ''
            ) {
                next++
            }

            const colSpan = next - i

            const field = schemeMap.value.get(
                String(fieldID)
            )

            // Hidden field
            if (field?.inputHidden) {
                result.push({
                    type: 'blank',
                    colSpan
                })

                i += colSpan
                continue
            }

            result.push({

                type: 'field',

                id: String(fieldID),

                field: String(fieldID),

                scheme: field,

                title:
                    field?.fieldTitle ?? String(fieldID),

                description:
                    field?.fieldDescription ?? '',

                inputComponent:
                    field?.inputComponent ?? 'text',

                inputReadOnly:
                    field?.inputReadOnly ?? false,

                inputBold:
                    field?.inputBold ?? false,

                inputDefaultWidth:
                    field?.inputDefaultWidth ?? '',

                options:
                    getOptions(field),

                value:
                    props.item?.[String(fieldID)] ?? '',

                colSpan,

                rowIndex,

                columnIndex: i
            })

            i += colSpan
        }

        return result
    })
})

// =====================================================
// COLUMN COUNT
// =====================================================

const columnCount = computed(() =>
    Math.max(
        0,
        ...props.matrix.map(row =>
            row?.length ?? 0
        )
    )
)

// =====================================================
// INPUT CLASS
// =====================================================

function getInputClass(cell) {
    return {
        'input-bold': cell.inputBold
    }
}

// =====================================================
// INPUT COMMON PROPS
// =====================================================

function getCommonProps(cell) {
    return {
        label: cell.title,
        hint: cell.description || undefined,
        readonly: cell.inputReadOnly,
        density: 'compact',
        variant: 'outlined',
        hideDetails: 'auto',
        class: getInputClass(cell)
    }
}

</script>

<template>

    <div class="grid-container">

        <div
            v-for="(row, rowIndex) in gridRows"
            :key="rowIndex"
            class="grid-row"
            :style="{
                gridTemplateColumns:
                    `repeat(${columnCount}, minmax(0, 1fr))`
            }"
        >

            <div
                v-for="(cell, cellIndex) in row"
                :key="`${rowIndex}-${cellIndex}`"
                :id="cell.id"
                :data-field="cell.field"
                class="grid-cell"
                :class="{
                    'grid-field': cell.type === 'field',
                    'grid-blank': cell.type === 'blank'
                }"
                :style="{
                    gridColumn: `span ${cell.colSpan}`
                }"
            >

                <template v-if="cell.type === 'field'">

                    <!-- TEXT -->

                    <v-text-field
                        v-if="cell.inputComponent === 'text'"
                        v-bind="getCommonProps(cell)"
                        :model-value="cell.value"
                        clearable
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- NUMBER -->

                    <v-text-field
                        v-else-if="cell.inputComponent === 'number'"
                        v-bind="getCommonProps(cell)"
                        :model-value="cell.value"
                        type="number"
                        clearable
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- TEXTAREA -->

                    <v-textarea
                        v-else-if="cell.inputComponent === 'textarea'"
                        v-bind="getCommonProps(cell)"
                        :model-value="cell.value"
                        rows="2"
                        auto-grow
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- DATE INPUT -->

                    <v-menu
                        v-else-if="
                            ['date', 'datepicker'].includes(cell.inputComponent)
                        "
                        :close-on-content-click="false"
                    >
                        <template #activator="{ props: menuProps }">
                            <v-text-field
                                v-bind="{
                                    ...getCommonProps(cell),
                                    ...menuProps
                                }"
                                :model-value="cell.value"
                                prepend-inner-icon="mdi-calendar"
                                readonly
                            />
                        </template>

                        <v-date-picker
                            :model-value="
                                cell.value
                                    ? new Date(cell.value + 'T00:00:00')
                                    : null
                            "
                            @update:model-value="
                                updateValue(
                                    cell.id,
                                    $event
                                        ? [
                                            $event.getFullYear(),
                                            String($event.getMonth() + 1).padStart(2, '0'),
                                            String($event.getDate()).padStart(2, '0')
                                        ].join('-')
                                        : ''
                                )
                            "
                        />
                    </v-menu>                       


                    
                    <!-- TIME -->

                    <v-text-field
                        v-else-if="cell.inputComponent === 'time'"
                        v-bind="getCommonProps(cell)"
                        :model-value="cell.value"
                        type="time"
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- SELECT -->

                    <v-select
                        v-else-if="cell.inputComponent === 'select'"
                        v-bind="getCommonProps(cell)"
                        :model-value="cell.value"
                        :items="cell.options"
                        clearable
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- AUTOCOMPLETE -->

                    <v-autocomplete
                        v-else-if="cell.inputComponent === 'autocomplete'"
                        v-bind="getCommonProps(cell)"
                        :model-value="cell.value"
                        :items="cell.options"
                        clearable
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- COMBOBOX -->

                    <v-combobox
                        v-else-if="cell.inputComponent === 'combobox'"
                        v-bind="getCommonProps(cell)"
                        :model-value="cell.value"
                        :items="cell.options"
                        clearable
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- CHECKBOX -->

                    <v-checkbox
                        v-else-if="cell.inputComponent === 'checkbox'"
                        :model-value="cell.value"
                        :label="cell.title"
                        :readonly="cell.inputReadOnly"
                        :density="'compact'"
                        hide-details
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- SWITCH -->

                    <v-switch
                        v-else-if="cell.inputComponent === 'switch'"
                        :model-value="cell.value"
                        :label="cell.title"
                        :readonly="cell.inputReadOnly"
                        :density="'compact'"
                        hide-details
                        color="primary"
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- RADIO -->

                    <v-radio-group
                        v-else-if="cell.inputComponent === 'radio'"
                        :model-value="cell.value"
                        :readonly="cell.inputReadOnly"
                        :density="'compact'"
                        hide-details
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    >
                        <v-radio
                            v-for="option in cell.options"
                            :key="option.value ?? option"
                            :label="option.title ?? option"
                            :value="option.value ?? option"
                        />
                    </v-radio-group>

                    <!-- FILE -->

                    <v-file-input
                        v-else-if="cell.inputComponent === 'file'"
                        v-bind="getCommonProps(cell)"
                        :model-value="cell.value"
                        clearable
                        show-size
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- SLIDER -->

                    <v-slider
                        v-else-if="cell.inputComponent === 'slider'"
                        :model-value="cell.value"
                        :label="cell.title"
                        :readonly="cell.inputReadOnly"
                        hide-details
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- RATING -->

                    <v-rating
                        v-else-if="cell.inputComponent === 'rating'"
                        :model-value="cell.value"
                        :readonly="cell.inputReadOnly"
                        hover
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- COLOR -->

                    <v-color-picker
                        v-else-if="cell.inputComponent === 'color'"
                        :model-value="cell.value"
                        :disabled="cell.inputReadOnly"
                        hide-inputs
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                    <!-- FALLBACK -->

                    <v-text-field
                        v-else
                        v-bind="getCommonProps(cell)"
                        :model-value="cell.value"
                        clearable
                        @update:model-value="
                            updateValue(cell.id, $event)
                        "
                    />

                </template>

            </div>

        </div>

    </div>


    <!-- Bottom Text Field Container -->
    

</template>

<style scoped>

.grid-container {
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 100%;
}

.grid-row {
    display: grid;
    gap: 6px;
}

.grid-cell {
    min-width: 0;
    padding: 5px;
    box-sizing: border-box;
}

.grid-field {
    background: #e3f0ff;
    border: 1px solid #bad4ee;
    border-radius: 5px;
    padding : 5px;
}

.grid-blank {
    background: transparent;
}

.input-bold :deep(input),
.input-bold :deep(textarea) {
    font-weight: 700;
}

</style>