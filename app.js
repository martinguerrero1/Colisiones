/** @type {HTMLCanvasElement} */
const canvas = document.getElementById("lienzo");
const ctx = canvas.getContext("2d");

const puntaje = document.querySelector(".puntaje")


//CLASES
class Controles{
    constructor(){
        this.left = false;
        this.right = false;
        this.up = false;
        this.down = false;
        this.#addListeners();
    }

    //metodo de todos los listeners que se jecuta constantemente en el constructor
    #addListeners(){
        window.addEventListener("keydown", (event) => {
            //Evitamos que se recargue al presionar una tecla, ya qyue es algo que suele pasar al actualizarse los eventos.
            if(["ArrowUP","ArrowDown","ArrowLeft","ArrowRight"].includes(event.key)){
                event.preventDefault();
            };

            //switch para verificar la tecla que se presiona
            switch (event.key){
                case 'ArrowUp':
                    this.up = true;
                    break;
                case 'ArrowDown':
                    this.down = true;
                    break;
                case 'ArrowLeft':
                    this.left = true;
                    break;
                case 'ArrowRight':
                    this.right = true;
                    break;
            };

        });

        //switch para verificar cuando se suelta la tecla y desactivar el movimiento
        window.addEventListener("keyup", (event) => {
            switch (event.key){
                case 'ArrowUp':
                    this.up = false;
                    break;
                case 'ArrowDown':
                    this.down = false;
                    break;
                case 'ArrowLeft':
                    this.left = false;
                    break;
                case 'ArrowRight':
                    this.right = false;
                    break;
            };
        })
    }
}


class Auto{
    constructor(x, y, ancho, alto, color){
        this.x = x;
        this.y = y;
        this.ancho = ancho;
        this.alto = alto;
        this.color = color;
        this.mirandoAbajo = false; 
        this.angulo = 0;
    }

    dibujar(){
        //atajo para evitar el this.
        const { x, y, ancho, alto, color, angulo } = this;

        //inversion de la direccion a la que mira el auto
        const inv = this.mirandoAbajo;

        //centralizacion del tamaño del auto
        const hw = ancho / 2;
        const hh = alto / 2;


        const capoY = inv ? hh - alto * 0.3 : -hh;
        const paraY = inv ? hh - alto * 0.38 : -hh + alto * 0.18;
        const lunetaY = inv ? -hh + alto * 0.18 : hh - alto * 0.28;

        ctx.save();
        ctx.translate(x + hw, y + hh);
        ctx.rotate(angulo);

        ctx.fillStyle = "#1a1a1a";
        const rW = ancho * 0.22;
        const rH = alto * 0.15;
        ctx.fillRect(-hw - rW * 0.4, -hh + alto * 0.06, rW, rH); // izq arriba
        ctx.fillRect(hw - rW * 0.6, -hh + alto * 0.06, rW, rH); // der arriba
        ctx.fillRect(-hw - rW * 0.4, -hh + alto * 0.79, rW, rH); // izq abajo
        ctx.fillRect(hw - rW * 0.6, -hh + alto * 0.79, rW, rH); // der abajo

        ctx.fillStyle = color;
        ctx.fillRect(-hw, -hh, ancho, alto);

        ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
        ctx.fillRect(-hw + ancho * 0.08, capoY, ancho * 0.84, alto * 0.28);

        ctx.fillStyle = "#b8dff5";
        ctx.fillRect(-hw + ancho * 0.14, paraY, ancho * 0.72, alto * 0.12);

        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.fillRect(
          -hw + ancho * 0.08,
          -hh + alto * 0.3,
          ancho * 0.84,
          alto * 0.4,
        );

        ctx.fillStyle = "#b8dff5";
        ctx.fillRect(-hw + ancho * 0.14, lunetaY, ancho * 0.72, alto * 0.08);

        ctx.restore();
    }

colisiona(otroAuto) {
    return (
      this.x < otroAuto.x + otroAuto.ancho && // mi lado izq < su lado der
      this.x + this.ancho > otroAuto.x && // mi lado der  > su lado izq
      this.y < otroAuto.y + otroAuto.alto && // mi techo     < su piso
      this.y + this.alto > otroAuto.y // mi piso      > su techo
    );
  }

}

//HERENCIA
class AutoJugador extends Auto{
    constructor(){
        super(canvas.width/2-25, canvas.height-100, 50, 80, "red")
        this.control = new Controles();
        this.velocidad = 0;
        this.velocidadMax = 4
        this.aceleracion = 0.2;
    }
    
    mover() {
        this.#fisicas();
    }

    #fisicas(){
        if(this.control.up){
            this.velocidad += this.aceleracion;
        }
        if (this.control.down) this.velocidad -= this.aceleracion;
        if (this.velocidad > this.velocidadMax) this.velocidad = this.velocidadMax;
        if (this.velocidad < (-this.velocidadMax)/2) this.velocidad = (-this.velocidadMax)/2;
        this.y -= this.velocidad;
        const velLateral = 3;
        if (this.control.left && this.x > 0) this.x-=velLateral;
        if (this.control.right && this.x + this.ancho < canvas.width) this.x+=velLateral;
        this.y = Math.max(0,Math.min(canvas.height-this.alto,this.y));
    }
}

class AutoEnemigo extends Auto{
    constructor(){
        const ancho = 50

        const X = Math.random()*canvas.width - ancho;

        const colores = [
            "#1C1C1C", // negro profundo
            "#2F4F4F", // gris oscuro azulado
            "#708090", // gris acero
            "#A9A9A9", // gris oscuro
            "#D3D3D3", // gris claro
            "#FFFFFF", // blanco
            "#0F3057", // azul oscuro
            "#1E3A5F", // azul grisáceo
            "#3B6EA5", // azul medio
            "#556B2F"  // verde oliva
        ];

        const color = colores[Math.floor(Math.random() * colores.length)];

        super(X, -90, ancho, 80, color)

        this.morandoAbajo = true;
        this.velocidad = 3 + (Math.random()*3);
    }

    mover(){
        this.y += this.velocidad;
    }

    destructor(){
        return this.y > canvas.height;
    }
}

class Juego{
    constructor(){
        this.jugador = new AutoJugador();
        this.enemigos = [];
        this.activo = true;
        this.puntos = 0;
        this.frameCount = 0;
    }

    get intervalSpawn(){
        return Math.max(30,60 - this.puntos);
    }

    _spawnEnemigo(){
        if (this.frameCount % this.intervalSpawn === 0){
            this.enemigos.push(new AutoEnemigo());
        }
    }

    _dibujarfondo(){
        ctx.fillStyle = "#8b8b8b";
        ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.fillStyle = "white";
        ctx.setLineDash([25,20]);
        ctx.lineWidth = 3;
        [canvas.width/3,(canvas.width/3)*2].forEach(lineX => {
            ctx.beginPath();
            ctx.moveTo(lineX, 0);
            ctx.lineTo(lineX, canvas.height);
            ctx.stroke();
        });
        ctx.setLineDash([])
    }
    
    update(){
        this.frameCount++;
        this._dibujarfondo();

        this.jugador.mover();
        this.jugador.dibujar();

        this._spawnEnemigo();
        this.enemigos = this.enemigos.filter(enemigo => {
            enemigo.mover();
            enemigo.dibujar();
            if (this.jugador.colisiona(enemigo)){
                this.activo = false;
                window.alert(`GAME OVER!`)
            }
            return !enemigo.destructor();
        });
        if (this.frameCount % 60 === 0){
            this.puntos++;
            puntaje.textContent = this.puntos;
        }
    }
}

let game = new Juego();

function gameLoop(){
    game.update();
    requestAnimationFrame(gameLoop);
}

gameLoop();