// Le cose che rotolano e corrono, senza librerie: poche forme (scatole tonde, tubi, sfere) disegnate come un cartone, cioè colori pieni,
// un’ombra netta e il contorno blu notte. Lo usano i dadi (js/tv/dadi.js), l’oca (js/giochi/oca-tavolo.js), il Sic Bo e la Schedina
// (js/giochi/schedina-stadio.js). Si disegna solo quando qualcosa si muove.
// Scena(tela) risponde null se il computer non sa disegnare in 3D: chi la usa ha sempre una versione piatta.
const Mat = {
  per: (a, b) => {
    const r = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let i = 0; i < 4; i++)
        r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3];
    return r;
  },
  // rotazione 3×3 (per righe), spostamento e scala
  da: (r, [x, y, z], [a, b, c] = [1, 1, 1]) =>
    new Float32Array([
      r[0] * a,
      r[3] * a,
      r[6] * a,
      0,
      r[1] * b,
      r[4] * b,
      r[7] * b,
      0,
      r[2] * c,
      r[5] * c,
      r[8] * c,
      0,
      x,
      y,
      z,
      1,
    ]),
  // rotazione di un angolo attorno a un asse di lunghezza 1
  giro: ([x, y, z], g) => {
    const c = Math.cos(g),
      s = Math.sin(g),
      t = 1 - c;
    return [
      t * x * x + c,
      t * x * y - s * z,
      t * x * z + s * y,
      t * x * y + s * z,
      t * y * y + c,
      t * y * z - s * x,
      t * x * z - s * y,
      t * y * z + s * x,
      t * z * z + c,
    ];
  },
  per3: (a, b) => [0, 1, 2].flatMap(i => [0, 1, 2].map(k => a[i * 3] * b[k] + a[i * 3 + 1] * b[3 + k] + a[i * 3 + 2] * b[6 + k])),
  guarda: (e, t) => {
    const n = v => {
        const l = Math.hypot(...v);
        return v.map(x => x / l);
      },
      x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      z = n([e[0] - t[0], e[1] - t[1], e[2] - t[2]]),
      x = n(x3([0, 1, 0], z)),
      y = x3(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -d(x, e), -d(y, e), -d(z, e), 1]);
  },
  lente: (campo, prop, a, b) => {
    const f = 1 / Math.tan(campo / 2);
    return new Float32Array([f / prop, 0, 0, 0, 0, f, 0, 0, 0, 0, (b + a) / (a - b), -1, 0, 0, (2 * b * a) / (a - b), 0]);
  },
  dritta: (r, a, b) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, 2 / (a - b), 0, 0, 0, (b + a) / (a - b), 1]),
};
const FERMO3 = [1, 0, 0, 0, 1, 0, 0, 0, 1]; // nessun giro
/* LE FORME: { p posizioni, n direzioni, u posto sulla figura, c colore fisso (il quarto numero a 1 = colore di chi la usa), i triangoli } */
const Forma = {
  nuova: () => ({ p: [], n: [], u: [], c: [], i: [] }),
  // più forme in una sola
  insieme: (...L) => {
    const r = Forma.nuova();
    for (const f of L) {
      const b = r.p.length / 3;
      for (const k of ['p', 'n', 'u', 'c']) for (const x of f[k]) r[k].push(x);
      for (const x of f.i) r.i.push(x + b);
    }
    return r;
  },
  griglia: (f, righe, colonne, da = 0) => {
    for (let y = 0; y < righe; y++)
      for (let x = 0; x < colonne; x++) {
        const a = da + y * (colonne + 1) + x,
          b = a + colonne + 1;
        f.i.push(a, b, a + 1, a + 1, b, b + 1);
      }
  },
  // scatola con gli spigoli tondi: w larga, h alta, d profonda, r raggio
  scatola: (w, h, d, r, s = 5) => {
    const f = Forma.nuova(),
      m = [w / 2 - r, h / 2 - r, d / 2 - r],
      L = [];
    for (let k = 0; k <= s; k++) L.push([-1, Math.tan(((k / s - 1) * Math.PI) / 4)]);
    for (let k = 0; k <= s; k++) L.push([1, Math.tan(((k / s) * Math.PI) / 4)]);
    for (const [asse, v] of [
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [2, 1],
      [2, -1],
    ]) {
      const [a, b] = v > 0 ? [(asse + 1) % 3, (asse + 2) % 3] : [(asse + 2) % 3, (asse + 1) % 3],
        da = f.p.length / 3;
      for (const [sb, eb] of L)
        for (const [sa, ea] of L) {
          const n = [0, 0, 0],
            p = [0, 0, 0];
          n[asse] = v;
          n[a] = ea;
          n[b] = eb;
          const l = Math.hypot(...n);
          for (let k = 0; k < 3; k++) n[k] /= l;
          p[asse] = v * m[asse] + n[asse] * r;
          p[a] = sa * m[a] + n[a] * r;
          p[b] = sb * m[b] + n[b] * r;
          f.p.push(...p);
          f.n.push(...n);
          f.u.push(p[0] / w + 0.5, p[2] / d + 0.5);
          f.c.push(1, 1, 1, 1);
        }
      const n = L.length - 1;
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          const q = da + y * (n + 1) + x,
            z = q + n + 1;
          f.i.push(q, q + 1, z, q + 1, z + 1, z);
        }
    }
    return f;
  },
  // un tubo che segue dei punti [x, y, raggio], nel piano x-y; schiaccia = quanto è stretto di fianco
  tubo: (punti, col, { giri = 18, passi = 26, schiaccia = 1 } = {}) => {
    const f = Forma.nuova(),
      n = punti.length - 1,
      // curva morbida che passa per tutti i punti
      dove = t => {
        const q = Math.min(n - 1, Math.floor(t * n)),
          k = t * n - q,
          P = j => punti[Math.max(0, Math.min(n, j))];
        return [0, 1, 2].map(c => {
          const [a, b, d, e] = [P(q - 1)[c], P(q)[c], P(q + 1)[c], P(q + 2)[c]];
          return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k * k * k);
        });
      };
    for (let y = 0; y <= passi; y++) {
      // più fitti alle estremità, dove il tubo si chiude tondo
      const t = (1 - Math.cos((y / passi) * Math.PI)) / 2,
        a = dove(Math.max(0, t - 0.004)),
        b = dove(Math.min(1, t + 0.004)),
        [x, z, r0] = dove(t),
        r = Math.max(0.0005, r0);
      let tx = b[0] - a[0],
        ty = b[1] - a[1];
      const l = Math.hypot(tx, ty) || 1,
        dr = (b[2] - a[2]) / l;
      tx /= l;
      ty /= l;
      for (let g = 0; g <= giri; g++) {
        const w = (g / giri) * 2 * Math.PI,
          c = Math.cos(w),
          s = Math.sin(w),
          no = [-ty * c - tx * dr, tx * c - ty * dr, s / schiaccia],
          q = Math.hypot(...no);
        f.p.push(x - ty * c * r, z + tx * c * r, s * r * schiaccia);
        f.n.push(no[0] / q, no[1] / q, no[2] / q);
        f.u.push(0, 0);
        f.c.push(...col);
      }
    }
    for (let y = 0; y < passi; y++)
      for (let g = 0; g < giri; g++) {
        const a = y * (giri + 1) + g,
          b = a + giri + 1;
        f.i.push(a, a + 1, b, a + 1, b + 1, b);
      }
    return f;
  },
  /* carne attorno a uno scheletro. anelli: [x, y, z, metà altezza, metà larghezza, osso]; catena: le ossa in fila, e «osso» dice a che punto
     della catena si è (1.3 = quasi tutto il secondo, un po’ il terzo), così le giunture piegano senza spezzarsi. col: un colore, o uno per
     anello; uovo: più stretto in alto; arco: solo una parte del giro, da 0 in cima; foglio: u è il posto sulla figura e non l’osso */
  carne: (anelli, catena, col, { giri = 12, passi = anelli.length * 2, uovo = 0, arco = null, foglio = false } = {}) => {
    const f = Forma.nuova(),
      n = anelli.length - 1,
      uno = !Array.isArray(col[0]),
      A = (j, c) => anelli[Math.max(0, Math.min(n, j))][c],
      dove = t => {
        const q = Math.min(n - 1, Math.floor(t * n)),
          k = t * n - q,
          r = [0, 1, 2, 3, 4].map(c => {
            const [a, b, d, e] = [A(q - 1, c), A(q, c), A(q + 1, c), A(q + 2, c)];
            return 0.5 * (2 * b + (d - a) * k + (2 * a - 5 * b + 4 * d - e) * k * k + (3 * b - a - 3 * d + e) * k * k * k);
          });
        return [...r, (A(q, 5) || 0) * (1 - k) + (A(q + 1, 5) || 0) * k];
      },
      [da, fino] = arco || [0, 2 * Math.PI],
      R = Array.from({ length: passi + 1 }, (_, y) => dove(y / passi)),
      P = R.map(([x, y, z, ra, rb], j) => {
        const [a, b] = [R[Math.max(0, j - 1)], R[Math.min(passi, j + 1)]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          [tx, ty] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        return Array.from({ length: giri + 1 }, (_, g) => {
          const w = da + ((fino - da) * g) / giri,
            c = Math.cos(w) * Math.max(0.0005, ra);
          return [x - ty * c, y + tx * c, z + Math.sin(w) * (1 - uovo * Math.cos(w)) * Math.max(0.0005, rb)];
        });
      }),
      // la direzione della superficie, dai punti vicini
      verso = (y, g) => {
        const gira = arco ? x => Math.max(0, Math.min(giri, x)) : x => (x + giri) % giri,
          a = P[Math.max(0, y - 1)][g],
          b = P[Math.min(passi, y + 1)][g],
          c = P[y][gira(g - 1)],
          d = P[y][gira(g + 1)],
          [u0, u1, u2] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
          [v0, v1, v2] = [d[0] - c[0], d[1] - c[1], d[2] - c[2]],
          m = [v1 * u2 - v2 * u1, v2 * u0 - v0 * u2, v0 * u1 - v1 * u0],
          l = Math.hypot(...m) || 1;
        return m.map(x => x / l);
      },
      anello = (y, tinta) => {
        const s = Math.max(0, R[y][5]),
          o = Math.min(catena.length - 1, Math.floor(s + 1e-6)),
          dopo = Math.min(catena.length - 1, o + 1),
          resto = dopo === o ? 0 : Math.min(0.999, Math.max(0, s - o));
        for (let g = 0; g <= giri; g++) {
          f.p.push(...P[y][g]);
          f.n.push(...verso(y, g));
          if (foglio) f.u.push(y / passi, g / giri);
          else f.u.push(catena[o] + resto, catena[dopo]);
          f.c.push(...tinta);
        }
      };
    let prima = null;
    for (let y = 0; y < passi; y++) {
      const tinta = uno ? col : col[Math.min(n, Math.round(((y + 0.5) / passi) * n))];
      // dove cambia il colore l’anello si raddoppia: il bordo resta netto
      if (prima !== tinta) anello(y, tinta);
      anello(y + 1, tinta);
      prima = tinta;
      const b = f.p.length / 3 - (giri + 1),
        a = b - (giri + 1);
      for (let g = 0; g < giri; g++) f.i.push(a + g, a + g + 1, b + g, a + g + 1, b + g + 1, b + g);
    }
    return f;
  },
  palla: ([x, y, z], r, col, k = 14) => {
    const f = Forma.nuova();
    for (let a = 0; a <= k; a++)
      for (let b = 0; b <= k; b++) {
        const t = (a / k) * Math.PI,
          g = (b / k) * 2 * Math.PI,
          n = [Math.sin(t) * Math.cos(g), Math.cos(t), Math.sin(t) * Math.sin(g)];
        f.p.push(x + n[0] * r, y + n[1] * r, z + n[2] * r);
        f.n.push(...n);
        f.u.push(0, 0);
        f.c.push(...col);
      }
    for (let a = 0; a < k; a++)
      for (let b = 0; b < k; b++) {
        const q = a * (k + 1) + b,
          w = q + k + 1;
        f.i.push(q, q + 1, w, q + 1, w + 1, w);
      }
    return f;
  },
  piano: r => ({
    p: [-r, 0, -r, r, 0, -r, -r, 0, r, r, 0, r],
    n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    u: [0, 0, 1, 0, 0, 1, 1, 1],
    c: Array(16).fill(1),
    i: [0, 2, 1, 1, 2, 3],
  }),
};
const lineare = h => {
  const n = parseInt(h.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255].map(x => (x / 255) ** 2.2);
};
// una pelle: u dice le due ossa che muovono quel punto, la prima con la parte intera e quanto conta la seconda con i decimali.
// X è il contorno, in parti di schermo: la forma un po’ più grossa, disegnata solo dietro. J 2 sono i soffi di polvere: ogni punto è il centro, u l’angolo del quadratino, n.x quanto è grande
const OSSA_MAX = 32;
const VERTICI = `#version 300 es
in vec3 p;in vec3 n;in vec2 u;in vec4 c;
uniform mat4 M,V,L,Z[OSSA_MAX];uniform float J;uniform vec2 K,X;
out vec3 vP,vN,vQ,vR;out vec2 vU;out vec4 vC,vL;
void main(){
  if(J>1.5){vP=p;vN=vQ=vR=n;vU=u;vC=c;vL=vec4(0.);gl_Position=V*vec4(p,1.)+vec4(u*K*n.x,0.,0.);return;}
  mat4 m=M;
  if(J>.5){int a=int(u.x);m=M*(Z[a]*(1.-fract(u.x))+Z[int(u.y+.5)]*fract(u.x));}
  vec4 w=m*vec4(p,1.);vP=w.xyz;vN=normalize(mat3(m)*n);vQ=p;vR=n;vU=u;vC=c;vL=L*vec4(w.xyz+vN*.03,1.);gl_Position=V*w;
  if(X.x>0.){vec2 d=(V*vec4(vN,0.)).xy;d.x*=X.y/X.x;d/=max(length(d),.0001);gl_Position.xy+=d*X*gl_Position.w;}}`;
const COLORE = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vP,vN,vQ,vR;in vec2 vU;in vec4 vC,vL;
uniform vec3 C,O,S,P[6],G,W;uniform vec4 Q,N;uniform float T,F,B;uniform vec2 X;uniform sampler2D A;uniform sampler2DShadow D;
out vec4 o;
float ombra(){
  vec3 q=vL.xyz/vL.w*.5+.5;
  if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.)return 1.;
  float s=0.,r=1.6/float(textureSize(D,0).x);
  for(int x=-MORBIDA;x<=MORBIDA;x++)for(int y=-MORBIDA;y<=MORBIDA;y++)s+=texture(D,vec3(q.xy+vec2(x,y)*r*2./float(MORBIDA),q.z-.0012));
  return s/float((MORBIDA*2+1)*(MORBIDA*2+1));
}
float punto(vec2 q,vec2 a){return length(q-a);}
void main(){
  const vec3 INK=vec3(.114,.082,.271);
  if(F>2.5){float a=vC.a*(1.-smoothstep(.86,.94,length(vU)));o=vec4(vC.rgb*a,a);return;}
  if(X.x>0.){if(dot(vN,O-vP)>0.)discard;o=vec4(INK,1.);return;}
  float l=ombra();
  if(F>1.5){float a=(1.-smoothstep(.35,.6,l))*B;o=vec4(INK*a,a);return;}
  vec3 b=vC.a<-.5?P[int(.5-vC.a)-1]:mix(vC.rgb,C,vC.a),n=normalize(vN);
  if(F>.5){
    // i puntini del dado: la faccia è quella verso cui guarda la superficie
    vec3 a=abs(vR);vec2 q;float v;
    if(a.y>a.x&&a.y>a.z){q=vQ.xz;v=vR.y>0.?1.:6.;}
    else if(a.z>a.x){q=vQ.xy;v=vR.z>0.?2.:5.;}
    else{q=vQ.zy;v=vR.x>0.?3.:4.;}
    q*=2.;float k=.5,d=9.;
    if(mod(v,2.)>.5)d=punto(q,vec2(0.));
    if(v>1.5)d=min(d,min(punto(q,vec2(-k,k)),punto(q,vec2(k,-k))));
    if(v>3.5)d=min(d,min(punto(q,vec2(k,k)),punto(q,vec2(-k,-k))));
    if(v>5.5)d=min(d,min(punto(q,vec2(-k,0.)),punto(q,vec2(k,0.))));
    float r=v<1.5?.25:.18,e=length(fwidth(vQ))*1.1+.003,s=1.-smoothstep(r-e,r+e,d);
    vec3 t=v<1.5?vec3(1.,.047,.028):vec3(.012,.0075,.06);
    b=mix(b,t,s);
  }
  if(T>1.5||(T>.5&&vR.y>.6)){vec4 t=texture(A,Q.xy+vU*Q.zw);b=mix(b,pow(t.rgb/max(t.a,.001),vec3(2.2)),t.a);}
  // due sole tinte: in luce e in ombra
  vec3 z=b*mix(G,W,smoothstep(.3,.34,max(dot(n,S),0.)*l));
  if(N.a>0.)z=mix(z,N.rgb,1.-exp(-pow(length(O-vP)*N.a,2.)));
  o=vec4(pow(z,vec3(1./2.2)),1.);
}`;
const BUIO = `#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1.);}`;
const LUCE = { sole: [1, 1, 1], terra: [0.46, 0.4, 0.56] };
const Scena = tela => {
  if (leggera) return null;
  const gl = tela.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, v],
      [gl.FRAGMENT_SHADER, f],
    ]) {
      const x = gl.createShader(t);
      gl.shaderSource(x, s.replace('OSSA_MAX', OSSA_MAX).replaceAll('MORBIDA', senzaVetro ? 1 : 2));
      gl.compileShader(x);
      gl.attachShader(p, x);
    }
    ['p', 'n', 'u', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const n = gl.getActiveUniform(p, i).name;
      u[n] = gl.getUniformLocation(p, n);
    }
    return { p, u };
  };
  const vero = prog(VERTICI, COLORE),
    buio = prog(VERTICI, BUIO);
  if (!vero || !buio) return null;
  const LATO = senzaVetro ? 1024 : 2048, // quanto sono fini le ombre
    td = gl.createTexture(),
    fb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, td);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, LATO, LATO, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  for (const [k, v] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, td, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const figura = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, figura);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  const io = {
    gl,
    fine: () => gl.isContextLost(),
    chiudi: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
    forma: f => {
      const a = gl.createVertexArray();
      gl.bindVertexArray(a);
      [
        ['p', 3],
        ['n', 3],
        ['u', 2],
        ['c', 4],
      ].forEach(([k, n], i) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f[k]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0);
      });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(f.i), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { a, n: f.i.length };
    },
    // polvere, neve sollevata, scintille: soffi sempre girati verso chi guarda. scrivi([[x, y, z, grandezza, [r, g, b], quanto si vede]])
    nube: n => {
      const a = gl.createVertexArray(),
        dati = new Float32Array(n * 4 * 12),
        indici = new Uint32Array(n * 6),
        b = gl.createBuffer();
      for (let i = 0; i < n; i++)
        indici.set(
          [0, 1, 2, 2, 1, 3].map(x => x + i * 4),
          i * 6,
        );
      gl.bindVertexArray(a);
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, dati.byteLength, gl.DYNAMIC_DRAW);
      [3, 3, 2, 4].reduce((da, quanti, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, quanti, gl.FLOAT, false, 48, da * 4);
        return da + quanti;
      }, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indici, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      const f = { a, n: 0 };
      f.scrivi = L => {
        const quanti = Math.min(n, L.length);
        for (let i = 0; i < quanti; i++) {
          const [x, y, z, r, [cr, cg, cb], alfa] = L[i];
          for (let k = 0; k < 4; k++)
            dati.set([x, y, z, r, 0, 0, k & 1 ? 1 : -1, k & 2 ? 1 : -1, cr, cg, cb, alfa], (i * 4 + k) * 12);
        }
        f.n = quanti * 6;
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, dati.subarray(0, quanti * 48));
        return f;
      };
      return f;
    },
    // il foglio con le scritte e le icone che finiscono sopra le forme
    foglio: c => {
      gl.bindTexture(gl.TEXTURE_2D, figura);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const x = gl.getExtension('EXT_texture_filter_anisotropic');
      if (x)
        gl.texParameterf(
          gl.TEXTURE_2D,
          x.TEXTURE_MAX_ANISOTROPY_EXT,
          Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
        );
    },
    // cose: [{ f forma, m matrice, c colore, q posto sul foglio (su: anche sulle facce in piedi), t 1 dado, 2 solo ombra, piatto: non fa ombra né contorno, liscio: solo il contorno in meno,
    // z le ossa di chi si muove e tinte i suoi altri colori, fino a sei, fo una forma più semplice per l’ombra }]; occhio e mira sono punti; raggio quanto è
    // grande la scena; soffi è una nube, disegnata per ultima; luce { sole: la tinta in luce, terra: quella in ombra }, tratto quanto è grosso il contorno in punti e nebbia [r, g, b, quanto è fitta]
    disegna: ({
      cose,
      occhio,
      mira,
      campo = 0.5,
      raggio = 6,
      centro = [0, 0, 0],
      buio: forza = 0.3,
      sole = [-0.42, 0.8, 0.43],
      luce = LUCE,
      nebbia = [0, 0, 0, 0],
      soffi = null,
      ombre: conOmbre = true,
      tratto = Math.max(1.5, tela.height * 0.007),
      vicino = 0.5,
      profondo = 120,
    }) => {
      const w = tela.width,
        h = tela.height,
        V = Mat.per(Mat.lente(campo, w / h, vicino, profondo), Mat.guarda(occhio, mira)),
        L = Mat.per(
          Mat.dritta(raggio, 0.1, raggio * 4),
          Mat.guarda(
            centro.map((x, i) => x + sole[i] * raggio * 2),
            centro,
          ),
        );
      const tutte = (p, ombre, contorno = 0) => {
        gl.useProgram(p.p);
        gl.uniformMatrix4fv(p.u.V, false, ombre ? L : V);
        if (!ombre) {
          gl.uniformMatrix4fv(p.u.L, false, L);
          gl.uniform3fv(p.u.O, occhio);
          gl.uniform3fv(p.u.S, sole);
          gl.uniform1f(p.u.B, forza);
          gl.uniform3fv(p.u.W, luce.sole);
          gl.uniform3fv(p.u.G, luce.terra);
          gl.uniform4fv(p.u.N, nebbia);
          gl.uniform2f(p.u.X, (2 * contorno) / w, (2 * contorno) / h);
          gl.uniform1i(p.u.A, 0);
          gl.uniform1i(p.u.D, 1);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, td);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, figura);
        }
        for (const x of cose) {
          if ((ombre || contorno) && (x.t === 2 || x.piatto)) continue;
          if (contorno && x.liscio) continue;
          gl.uniformMatrix4fv(p.u.M, false, x.m);
          gl.uniform1f(p.u.J, x.z ? 1 : 0);
          if (x.z) gl.uniformMatrix4fv(p.u['Z[0]'], false, x.z);
          if (!ombre) {
            gl.uniform3fv(p.u.C, x.c || [1, 1, 1]);
            gl.uniform1f(p.u.F, x.t || 0);
            gl.uniform1f(p.u.T, x.q ? (x.su ? 2 : 1) : 0);
            if (x.tinte) gl.uniform3fv(p.u['P[0]'], x.tinte);
            if (x.q) gl.uniform4fv(p.u.Q, x.q);
          }
          const f = (ombre && x.fo) || x.f;
          gl.bindVertexArray(f.a);
          gl.drawElements(gl.TRIANGLES, f.n, gl.UNSIGNED_INT, 0);
        }
        if (!ombre && !contorno && soffi?.n) {
          gl.depthMask(false);
          gl.uniform1f(p.u.J, 2);
          gl.uniform1f(p.u.F, 3);
          gl.uniform2f(p.u.K, 1 / Math.tan(campo / 2) / (w / h), 1 / Math.tan(campo / 2));
          gl.bindVertexArray(soffi.a);
          gl.drawElements(gl.TRIANGLES, soffi.n, gl.UNSIGNED_INT, 0);
          gl.depthMask(true);
        }
        gl.bindVertexArray(null);
      };
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, LATO, LATO);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      if (conOmbre) tutte(buio, true); // senza, il foglio delle ombre resta vuoto e tutto è in luce
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (tratto) tutte(vero, false, tratto);
      tutte(vero, false);
      return V;
    },
    /* SCHERMI LENTI. Chi disegna qualcosa che corre chiama ritmo a ogni fotogramma con i secondi passati; ogni secondo circa si tirano le somme.
       Prima si disegna meno fitto, così il movimento resta liscio. Se dopo due passi non è cambiato niente la colpa non è dei punti da
       colorare (o lo schermo va a 30 immagini al secondo di suo) e si torna nitidi. Se nemmeno così ce la fa sale il grado: 1 togliere
       ombre e sfondo, 2 passare alla versione piatta. I telefoni hanno bisogno della TV libera. */
    nitido: senzaVetro ? 0.8 : 1,
    grado: 0,
    ritmo: dt => {
      const r = (io.r ||= { n: 0, t: 0, passi: 0, prima: 0, da: 1, inutile: false, piano: 0 });
      // un salto isolato (la pagina nascosta, un pannello che si apre) non conta
      r.t += Math.min(dt, 0.4);
      if (++r.n < 5 || (r.t < 1.1 && r.n < 40)) return io.grado;
      const media = r.t / r.n,
        minimo = io.nitido < 0.55 || r.inutile;
      if (media > 0.07 && minimo) {
        r.piano += r.t;
        if (r.piano > (io.grado ? 3 : 1)) {
          io.grado = Math.min(2, io.grado + 1);
          r.piano = 0;
        }
      } else {
        r.piano = Math.max(0, r.piano - r.t);
        if (media > 0.07) io.nitido = 0.5;
        else if (r.passi > 1 && media > r.prima * 0.9) {
          io.nitido = r.da;
          r.inutile = true;
        } else if (media > 0.026 && !minimo) {
          if (!r.passi || media <= r.prima * 0.9) Object.assign(r, { passi: 0, prima: media, da: io.nitido });
          r.passi++;
          io.nitido *= 0.8;
        }
      }
      r.n = r.t = 0;
      return io.grado;
    },
    // una partita nuova: chi era passato alla versione piatta ci riprova, partendo da quella senza ombre
    riprova: () => {
      io.r = null;
      io.grado = Math.min(1, io.grado);
      return io;
    },
    // la tela segue la grandezza del suo spazio nella pagina
    misura: () => {
      const d = Math.min(2, devicePixelRatio || 1) * io.nitido,
        w = Math.round(tela.clientWidth * d),
        h = Math.round(tela.clientHeight * d);
      if (!w || !h) return false;
      if (tela.width !== w || tela.height !== h) {
        tela.width = w;
        tela.height = h;
      }
      return true;
    },
  };
  return io;
};
