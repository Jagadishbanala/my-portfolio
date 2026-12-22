// The road of years. One unit is one metre of road; `years` says which year sits where.
// x picks the column, z where the line starts (0 is the first year), size how long it is.
export const length = 17

export const years = [
    [ 0, 2015 ],
    [ 3.4, 2020 ],
    [ 5.2, 2023 ],
    [ 9.5, 2024 ],
    [ 11.4, 2025 ],
    [ 13.2, 2026 ],
    [ 17, 2026.99 ],
]

export const lines = [
    { x: 1.22, z: 0, size: 3.1, hasEnd: true, color: 'blue', text: [ 'DIPLOMA, ECE', 'SBTET', 'JUN 2015 TO DEC 2019' ] },
    { x: 3.21, z: -3.9, size: 5.5, hasEnd: true, color: 'blue', text: [ 'B.TECH, ECE', 'MALLA REDDY COLLEGE', 'OCT 2020 TO NOV 2023' ] },
    { x: 1.22, z: -5.3, size: 1.1, hasEnd: true, color: 'green', text: [ 'UI/UX DESIGN COURSE', 'ELEARN INFOTECH', 'JAN TO MAR 2023' ] },
    { x: 1.22, z: -7.1, size: 1.2, hasEnd: true, color: 'orange', text: [ 'ENUT TECHNOLOGIES', 'UI/UX DESIGNER', 'MAR TO AUG 2023' ] },
    { x: 1.22, z: -9.1, size: 1.9, hasEnd: true, color: 'orange', text: [ 'MTOUCH LABS', 'UI/UX DESIGNER', 'SEPT 2023 TO DEC 2024' ] },
    { x: 1.22, z: -11.8, size: 5.2, hasEnd: false, color: 'purple', text: [ 'UMM DIGITAL', 'SENIOR UI/UX DESIGNER', 'JAN 2025 TO NOW' ] },
    { x: 3.21, z: -13.6, size: 1.8, hasEnd: true, color: 'purple', text: [ 'ELIXIR GLOBAL', 'THROUGH UMM DIGITAL', 'APR TO SEPT 2026' ] },
]
