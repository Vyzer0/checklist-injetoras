var SHEET_URL="https://script.google.com/macros/s/AKfycbyoEVcsxkF5FmZPry_LFpemC4fmqkawokJxg0CyZZX2G1mV3MRQpR0DZXuAVsj-PlKs/exec";
var KEY="chk-injetoras",$=function(i){return document.getElementById(i)},res="";
var TURNOS=["1º turno","2º turno","3º turno"],VERIFS=["1ª verificação","2ª verificação"];
function load(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
var sel=$("inj");for(var i=1;i<=21;i++){var o=document.createElement("option");o.value=i;o.textContent="Injetora "+i;sel.appendChild(o)}
var q=new URLSearchParams(location.search).get("inj");if(q&&q>=1&&q<=21)sel.value=q;
$("sub").textContent=SHEET_URL?"Os registros vão para a planilha":"Protótipo · os dados ficam só neste aparelho";
function agora(){var d=new Date();return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
$("hora").value=agora();
function check(){$("send").disabled=!(res&&$("mat").value.trim()&&$("hora").value&&(res==="Aprovado"||$("obs").value.trim())&&!escolhendo)}
function marcar(v){res=(res===v)?"":v;$("ok").className="okbox"+(res==="Aprovado"?" on":"");$("no").className="okbox no"+(res==="Reprovado"?" on":"");$("ok").firstChild.textContent=res==="Aprovado"?"✓":"";$("no").firstChild.textContent=res==="Reprovado"?"✗":"";check()}
$("ok").onclick=function(){marcar("Aprovado")};$("no").onclick=function(){marcar("Reprovado")};
["mat","hora","obs"].forEach(function(i){$(i).addEventListener("input",check)});
$("send").onclick=function(){
  var r={data:new Date().toLocaleDateString("pt-BR"),horario:$("hora").value,injetora:+sel.value,turno:$("turno").value,funcao:$("func").value,matricula:$("mat").value.trim(),nome:$("nome").value.trim(),verificacao:$("verif").value,resultado:res,obs:$("obs").value.trim()};
  var a=load();a.push(r);save(a);
  var resumo=r.resultado+", injetora "+r.injetora+", "+r.turno+", "+r.verificacao+", "+r.horario;
  res="Aprovado";marcar("Aprovado");$("obs").value="";$("hora").value=agora();check();
  if(!SHEET_URL){$("msg").textContent="Salvo neste aparelho: "+resumo+".";return}
  $("msg").textContent="Enviando…";
  fetch(SHEET_URL,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(r)})
    .then(function(x){return x.text()})
    .then(function(t){$("msg").textContent=t.trim()==="ok"?"Registrado na planilha: "+resumo+".":"O script respondeu algo inesperado: "+t.slice(0,80)})
    .catch(function(e){$("msg").textContent="Salvo no aparelho, mas não consegui confirmar o envio à planilha. Confira o link e a implantação."});
};
function show(n){$("v1").className=n==1?"":"hide";$("v2").className=n==2?"":"hide";$("n1").className=n==1?"on":"";$("n2").className=n==2?"on":"";if(n==2)panel()}
$("n1").onclick=function(){show(1)};$("n2").onclick=function(){show(2)};
function panel(){
  var hoje=new Date().toLocaleDateString("pt-BR"),c={};
  load().forEach(function(r){if(r.data===hoje){var k=r.injetora+"|"+r.turno+"|"+r.verificacao;c[k]=c[k]||{};c[k][r.funcao]=r.resultado}});
  var h="";
  for(var i=1;i<=21;i++){h+="<tr><td>"+i+"</td>";
    TURNOS.forEach(function(t){h+="<td>"+VERIFS.map(function(v){var m=c[i+"|"+t+"|"+v]||{},ks=Object.keys(m),n=ks.length,bad=ks.some(function(f){return m[f]==="Reprovado"});return '<span class="tag'+(bad?" bad":(n==4?" on":""))+'">'+v.charAt(0)+"ª "+n+"/4</span>"}).join("<br>")+"</td>"});
    h+="</tr>"}
  $("tb").innerHTML=h;
}
$("csv").onclick=function(){
  var l=["data;horario;injetora;turno;funcao;matricula;nome;verificacao;resultado;obs"].concat(load().map(function(r){return[r.data,r.horario,r.injetora,r.turno,r.funcao,r.matricula,r.nome,r.verificacao,r.resultado,r.obs].join(";")}));
  var u=URL.createObjectURL(new Blob(["\ufeff"+l.join("\n")],{type:"text/csv"})),x=document.createElement("a");x.href=u;x.download="registros.csv";x.click();
};
var INICIO_TURNOS = [
  { nome: "1º turno", inicio: "05:40" },
  { nome: "2º turno", inicio: "14:00" },
  { nome: "3º turno", inicio: "22:17" }
];
function turnoDe(hhmm) {
  var p = hhmm.split(":");
  var min = (+p[0]) * 60 + (+p[1]); 

  var turno = INICIO_TURNOS[INICIO_TURNOS.length - 1].nome;
  INICIO_TURNOS.forEach(function(t) {
    var q = t.inicio.split(":");
    if (min >= (+q[0]) * 60 + (+q[1])) turno = t.nome;
  });
  return turno;
}
$("turno").value = turnoDe(agora());
// Matrícula: busca o nome e ajuda com matrículas abreviadas
var tNome, escolhendo = false, opcoes = [];

function nota(txt) {
  var s = $("sug");
  s.innerHTML = txt ? '<p class="nota">' + txt + '</p>' : "";
  s.className = txt ? "sug" : "sug hide";
}

function aplicar(mat, nome) {
  $("mat").value = mat;
  $("nome").value = nome || "";
  escolhendo = false;
  nota(nome ? "" : "Matrícula sem nome na lista (provavelmente desligado). Confira se digitou certo.");
  check();
}

function buscarNome() {
  var m = $("mat").value.trim();
  $("nome").value = "";
  escolhendo = false;
  nota("");
  check();
  clearTimeout(tNome);
  if (!m || !SHEET_URL) return;
  tNome = setTimeout(function () {
    fetch(SHEET_URL + "?mat=" + encodeURIComponent(m))
      .then(function (x) { return x.json(); })
      .then(function (j) {
        if ($("mat").value.trim() !== m) return;   // ignora resposta antiga
        opcoes = (j.exato ? [j.exato] : []).concat(j.sugestoes || []);
        if (opcoes.length === 0) { nota("Matrícula não cadastrada."); return; }
        if (j.exato && opcoes.length === 1) { aplicar(j.exato.mat, j.exato.nome); return; }
        escolhendo = true;
        check();
        if (j.total > 6) {
          nota("Muitas matrículas terminam com esses números. Digite mais dígitos.");
          return;
        }
        var h = '<p class="nota">' + (j.exato ? "Há mais de uma matrícula possível. Qual é a sua?"
                                              : "Você quis dizer qual matrícula?") + '</p>';
        opcoes.forEach(function (o, i) {
          h += '<button type="button" class="opt" data-i="' + i + '">' + o.mat + " · " + (o.nome || "sem nome") + "</button>";
        });
        h += '<button type="button" class="opt nao" data-i="-1">Nenhuma dessas</button>';
        $("sug").innerHTML = h;
        $("sug").className = "sug";
      })
      .catch(function () { nota(""); });
  }, 400);
}

$("sug").addEventListener("click", function (e) {
  var i = e.target.dataset.i;
  if (i === undefined) return;
  if (+i === -1) {
    escolhendo = false;
    nota("Será registrada como digitada, sem nome.");
    check();
    return;
  }
  aplicar(opcoes[+i].mat, opcoes[+i].nome);
});
$("mat").addEventListener("input", buscarNome);
