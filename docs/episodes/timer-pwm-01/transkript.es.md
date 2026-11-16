# Temporizadores y PWM — transcripción en español

[Introducción: logotipos de IncluLearn.ai y THM. Tres señales PWM al 20 %, 50 % y 80 %; modelos cualitativos de LED, motor y calefacción.]

La modulación por ancho de pulso, o PWM, alterna entre un nivel alto y un nivel bajo. Aquí el período permanece constante. El ciclo de trabajo es la proporción del tiempo en nivel alto: por ejemplo, veinte, cincuenta u ochenta por ciento. Así se modifica la acción media sin un nivel analógico intermedio. Esta técnica se utiliza, entre otras aplicaciones, para regular una LED, controlar un motor de corriente continua o una calefacción. Para una carga resistiva ideal con nivel de encendido constante, la potencia media es proporcional al ciclo de trabajo. El ojo integra la luz en el tiempo, pero no genera potencia eléctrica. La inercia mecánica suaviza la velocidad del motor y la inercia térmica ralentiza la respuesta de la calefacción. En la práctica, estos efectos no son necesariamente lineales. Una frecuencia demasiado baja puede causar parpadeo o variaciones del par. ¿Cómo puede un microcontrolador generar esta señal sin que el procesador conmute continuamente?

[Esquema: núcleo Cortex-M4 y periférico TIM1 dentro del microcontrolador.]

Un temporizador hardware puede proporcionar una base de tiempo regular y generar cambios de nivel repetidos mientras el procesador realiza otras tareas. En el STM32F429, los temporizadores son periféricos del microcontrolador. El Cortex-M4 es el núcleo del procesador: son elementos distintos. Sigamos el recorrido desde el reloj de entrada del temporizador hasta la referencia PWM interna.

[Esquema: distribución del reloj a TIM1 mediante APB2; la hipótesis de 1 MHz es independiente de la configuración del curso.]

El punto de partida es el reloj de entrada del temporizador. En el STM32 lo distribuye el árbol de reloj; depende, entre otras cosas, de la configuración del reloj del bus. TIM1 está conectado a APB2. En el ejemplo de configuración del manual de prácticas, SystemCoreClock vale ciento sesenta y ocho megahercios. Ese valor no es automáticamente el reloj de entrada del temporizador. Para determinarlo hay que comprobar la configuración real de RCC, el divisor APB2 y TIMPRE. Para nuestro modelo de cálculo independiente, suponemos explícitamente un reloj del temporizador de un megahercio; no es el reloj real del curso.

[Animación a cámara lenta: diez flancos de entrada hacen avanzar CNT; CNT cuenta de cero a nueve y vuelve a cero.]

El preescalador genera el reloj del contador a partir del reloj de entrada. Cuando el registro PSC contiene nueve, el divisor interno recorre diez estados, de cero a nueve. Solo después de diez flancos del reloj de entrada del temporizador, CNT avanza un paso. El valor final almacenado es nueve: por tanto, el divisor es PSC más uno, es decir diez. Un megahercio se convierte así en cien kilohercios. El contador CNT se incrementa en cada ciclo de su reloj. El registro de autorrecarga ARR también contiene nueve. CNT recorre, por tanto, diez valores de cero a nueve y luego vuelve a cero. Diez pasos a cien kilohercios forman un período completo de cien microsegundos, equivalente a diez kilohercios.

[Gráfica: escalera de CNT y OC1REF; la señal baja en CNT = CCR1 y sube al volver a cero.]

Añadamos ahora la comparación de salida. En nuestro ejemplo, el registro de captura y comparación CCR1 contiene el valor cuatro. En el modo PWM uno idealizado, la referencia interna está en nivel alto para los valores del contador cero, uno, dos y tres. A partir del valor cuatro está en nivel bajo. Después de volver a cero, la secuencia comienza de nuevo. Cuatro de diez pasos están en nivel alto: el ciclo de trabajo es del cuarenta por ciento. Cambiar CCR desplaza el límite entre los niveles alto y bajo. Cambiar el preescalador o ARR afecta, respectivamente, a la base de tiempo o al período.

[Esquema: referencia de salida, habilitación de canal y salida principal, polaridad y conflicto de SDRAM en PE11.]

Hasta ahora hemos considerado una señal interna idealizada del temporizador. Para que aparezca en un pin real hace falta configuración adicional: debe habilitarse el canal correspondiente del temporizador, el GPIO debe usar la función alternativa correcta y, en TIM1, también debe habilitarse la salida principal. En la práctica PES, el segmento DOT de la pantalla se controla mediante el canal dos de TIM1 en el pin PE11; aquí se usa CCR2 y no CCR1. El segmento es activo en nivel bajo y también debe ser correcta la selección del dígito. En la placa Discovery, PE11 también está conectado a una línea de datos SDRAM: ambas funciones no pueden estar activas simultáneamente.

[Esquema: al cambiar ARR varían el período y la proporción en nivel alto; aparecen dos preguntas.]

El árbol de reloj proporciona el reloj del temporizador, el preescalador lo divide, ARR determina la duración de un ciclo del contador y el valor de comparación determina la proporción interna en nivel alto en el modo PWM elegido. Cambiar ARR no modifica automáticamente el valor almacenado en CCR; por eso también puede cambiar el ciclo de trabajo. La señal visible en la placa depende además de las habilitaciones, las polaridades y el cableado. Para terminar, dos preguntas: ¿qué registros modificarías para reducir a la mitad la frecuencia PWM? ¿Y por qué una señal interna activa en nivel alto no significa automáticamente que el segmento DOT se encienda?

[Créditos: logotipos de IncluLearn.ai, THM y el emblema oficial español de cofinanciación de la Unión Europea; colaboradores y sitio del proyecto.]

Este vídeo educativo se ha realizado en el marco del proyecto IncluLearn.ai de la Technische Hochschule Mittelhessen. El proyecto lo llevan a cabo ITI y BliZ, el centro para estudiantes ciegos y con discapacidad visual. El socio práctico asociado es Carl-Strehl-Schule-Marburg, blista. Cuenta con el apoyo del Fondo Europeo de Desarrollo Regional y del estado federado de Hesse. Cofinanciado por la Unión Europea.
