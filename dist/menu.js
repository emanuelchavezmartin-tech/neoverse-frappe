// Precios en pesos mexicanos. El precio base corresponde al vaso chico.
const tienda = {
  opciones: {
    "Tamaño": [["CH",0,"350 ml"],["M",10,"480 ml"],["G",20,"620 ml"]],
    "Leche": [["Entera",0],["Deslactosada",0],["Avena",12],["Almendra",12]],
    "Hielo": [["Poco",0],["Normal",0],["Extra",0]],
    "Azúcar": [["Sin añadir",0],["Poca",0],["Normal",0]]
  },
  sabores: [
    {name:"Matcha",title:"Matcha Lunar",price:89, group:"Té",tag:"Frappé de té verde",line:"Verde, cremoso y muy frío.",desc:"Matcha batido con leche, hielo frappé y una nube de crema con salsa de té verde.", tags:["Matcha","Leche","Crema"], extras:[["Matcha extra",15],["Miel",8],["Doble crema",10]], ingredient:"Matcha", note:"Té verde en polvo. Su ligero amargor equilibra el dulzor de la crema.",colors:["#003e2b","#00864d","#bfff47","#05ae61","#004928","#006039"],hue:8},
    {name:"Caramelo",title:"Caramelo Solar",price:95,group:"Café",tag:"Frappé de café",line:"Café intenso, final salado.",desc:"Espresso con leche, caramelo salado entre los hielos y un remolino de crema.",tags:["Espresso","Caramelo","Sal"],extras:[["Caramelo extra",10],["Shot de café",15],["Doble crema",10]],ingredient:"Café",note:"El espresso aporta notas tostadas que se mezclan con el caramelo.",colors:["#48200f","#b14b1c","#ffdd83","#ef8739","#48200f","#76321b"],hue:-40},
    {name:"Fresa",title:"Fresa Nova",price:85,group:"Fruta",tag:"Frappé de fruta",line:"Fresas con crema, en hielo.",desc:"Fresas en trozos, leche fría y un hilo de salsa de fresa sobre la crema batida.",tags:["Fresa","Leche","Crema"],extras:[["Más fresa",12],["Chispas de chocolate",12],["Doble crema",10]],ingredient:"Fresa",note:"En trozos y en salsa. Un toque ácido en cada trago de leche fría.",colors:["#8f113e","#ed4277","#ffe2ed","#ff92b8","#6f0b34","#e93870"],hue:-95},
    {name:"Mango",title:"Mango Eclipse",price:85,group:"Fruta",tag:"Frappé tropical",line:"Dulce con un giro ácido.",desc:"Mango con maracuyá, hielo triturado y una corona de crema bañada en mango.",tags:["Mango","Maracuyá","Crema"],extras:[["Más mango",12],["Chamoy",8],["Doble crema",10]],ingredient:"Mango",note:"La pulpa da cuerpo a la mezcla y el maracuyá pone el toque ácido.",colors:["#933506","#f57d02","#fff092","#ffbe19","#672108","#cc5800"],hue:-26},
    {name:"Arándano",title:"Arándano Polar",price:95,group:"Fruta",tag:"Frappé de fruta",line:"Una mezcla de tonos violeta.",desc:"Arándanos con leche y hielo, crema batida y vetas de compota de fruta.",tags:["Arándano","Leche","Compota"],extras:[["Más arándanos",15],["Miel",8],["Doble crema",10]],ingredient:"Arándano",note:"La fruta entera y la compota dan dos texturas al mismo vaso.",colors:["#21135f","#5942ec","#e4cdfd","#8f76ff","#281568","#4031c7"],hue:188},
    {name:"Cacao",title:"Cacao Oscuro",price:99,group:"Cacao",tag:"Frappé de chocolate",line:"Chocolate por partida doble.",desc:"Cacao con leche y hielo, salsa de chocolate oscuro y virutas sobre la crema.",tags:["Cacao","Chocolate","Crema"],extras:[["Más chocolate",12],["Shot de café",15],["Doble crema",10]],ingredient:"Cacao",note:"El cacao da intensidad a la base y las virutas de chocolate aportan textura.",colors:["#240f12","#6b3021","#ffdbac","#a75432","#3e1014","#50221a"],hue:-54}
  ]
}
if(typeof module!=='undefined') module.exports=tienda;
