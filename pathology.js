/**
 * Модуль патологій зору
 * Моделювання порушень зору через зміну геометрії
 */

export class EyePathology {
    constructor(anatomy, optics) {
        this.anatomy = anatomy;
        this.optics = optics;
        
        this.currentPathology = 'normal';
        this.correction = null;
    }
    
    /**
     * Встановлює патологію
     */
    setPathology(pathology) {
        this.currentPathology = pathology;
        this.correction = null; // Скинути корекцію при зміні патології
        
        // Видалити попередні елементи корекції
        if (this.anatomy.groups.correction) {
            this.anatomy.groups.correction.innerHTML = '';
        }
        
        this.anatomy.setPathology(pathology);
        
        // Змінити геометрію ока залежно від патології
        switch(pathology) {
            case 'myopia':
                // Короткозорість - подовжене око
                this.anatomy.setEyeLength(26); // Норма 24мм
                break;
                
            case 'hyperopia':
                // Далекозорість - вкорочене око
                this.anatomy.setEyeLength(22); // Норма 24мм
                break;
                
            case 'astigmatism':
                // Астигматизм - нерівна кривизна рогівки
                this.anatomy.setEyeLength(24);
                // Деформація рогівки буде в render
                break;
                
            case 'cataract':
                // Катаракта - помутніння кришталика
                this.anatomy.setEyeLength(24);
                break;
                
            default:
                // Норма
                this.anatomy.setEyeLength(24);
        }
        
        this.anatomy.render();
        this.optics.update();
    }
    
    /**
     * Застосовує корекцію
     */
    applyCorrection(correctionType) {
        this.correction = correctionType;
        
        // Візуалізувати корекцію
        this.renderCorrection();
    }
    
    /**
     * Відмальовує корекцію
     */
    renderCorrection() {
        // Видалити попередні елементи корекції
        const correctionGroup = this.anatomy.groups.correction;
        if (correctionGroup) {
            correctionGroup.innerHTML = '';
        }
        
        if (!this.correction) return;
        
        const opticalPoints = this.anatomy.getOpticalPoints();
        const ns = "http://www.w3.org/2000/svg";
        
        switch(this.correction) {
            case 'glasses':
                this.drawGlasses(opticalPoints, ns);
                break;
            case 'contacts':
                this.drawContactLens(opticalPoints, ns);
                break;
            case 'laser':
                // Лазерна корекція змінює форму рогівки
                // Візуалізується через зміну параметрів
                break;
            case 'lens-replace':
                // Заміна кришталика
                this.drawArtificialLens(opticalPoints, ns);
                break;
        }
    }
    
    /**
     * Малює окуляри
     */
    drawGlasses(opticalPoints, ns) {
        const { eyeCenterX, eyeCenterY } = this.anatomy.config;
        
        // Окуляри - додаткова лінза перед оком
        const glassesGroup = document.createElementNS(ns, 'g');
        glassesGroup.setAttribute('id', 'glasses-correction');
        
        // Оправа
        const frame = document.createElementNS(ns, 'ellipse');
        frame.setAttribute('cx', eyeCenterX);
        frame.setAttribute('cy', eyeCenterY - 50);
        frame.setAttribute('rx', 60);
        frame.setAttribute('ry', 45);
        frame.setAttribute('fill', 'none');
        frame.setAttribute('stroke', '#333');
        frame.setAttribute('stroke-width', '3');
        glassesGroup.appendChild(frame);
        
        // Лінза (для короткозорості - розсіювальна, для далекозорості - збиральна)
        const lensType = this.currentPathology === 'myopia' ? 'diverging' : 'converging';
        
        if (lensType === 'diverging') {
            // Розсіювальна лінза (увігнута)
            const lens = document.createElementNS(ns, 'path');
            const d = `M ${eyeCenterX - 50} ${eyeCenterY - 50}
                       Q ${eyeCenterX} ${eyeCenterY - 45}, ${eyeCenterX + 50} ${eyeCenterY - 50}
                       Q ${eyeCenterX} ${eyeCenterY - 55}, ${eyeCenterX - 50} ${eyeCenterY - 50}`;
            lens.setAttribute('d', d);
            lens.setAttribute('fill', 'rgba(200, 200, 255, 0.3)');
            lens.setAttribute('stroke', '#666');
            lens.setAttribute('stroke-width', '2');
            glassesGroup.appendChild(lens);
        } else {
            // Збиральна лінза (опукла)
            const lens = document.createElementNS(ns, 'path');
            const d = `M ${eyeCenterX - 50} ${eyeCenterY - 50}
                       Q ${eyeCenterX} ${eyeCenterY - 55}, ${eyeCenterX + 50} ${eyeCenterY - 50}
                       Q ${eyeCenterX} ${eyeCenterY - 45}, ${eyeCenterX - 50} ${eyeCenterY - 50}`;
            lens.setAttribute('d', d);
            lens.setAttribute('fill', 'rgba(200, 200, 255, 0.3)');
            lens.setAttribute('stroke', '#666');
            lens.setAttribute('stroke-width', '2');
            glassesGroup.appendChild(lens);
        }
        
        if (!this.anatomy.groups.correction) {
            const correctionGroup = document.createElementNS(ns, 'g');
            correctionGroup.setAttribute('id', 'correction-group');
            this.anatomy.svg.appendChild(correctionGroup);
            this.anatomy.groups.correction = correctionGroup;
        }
        
        this.anatomy.groups.correction.appendChild(glassesGroup);
    }
    
    /**
     * Малює контактну лінзу
     */
    drawContactLens(opticalPoints, ns) {
        const { eyeCenterX, eyeCenterY } = this.anatomy.config;
        
        const contactGroup = document.createElementNS(ns, 'g');
        contactGroup.setAttribute('id', 'contact-correction');
        
        // Контактна лінза на рогівці
        const lens = document.createElementNS(ns, 'ellipse');
        lens.setAttribute('cx', eyeCenterX);
        lens.setAttribute('cy', eyeCenterY - 50);
        lens.setAttribute('rx', 55);
        lens.setAttribute('ry', 50);
        lens.setAttribute('fill', 'rgba(150, 200, 255, 0.4)');
        lens.setAttribute('stroke', '#4a90e2');
        lens.setAttribute('stroke-width', '2');
        contactGroup.appendChild(lens);
        
        if (!this.anatomy.groups.correction) {
            const correctionGroup = document.createElementNS(ns, 'g');
            correctionGroup.setAttribute('id', 'correction-group');
            this.anatomy.svg.appendChild(correctionGroup);
            this.anatomy.groups.correction = correctionGroup;
        }
        
        this.anatomy.groups.correction.appendChild(contactGroup);
    }
    
    /**
     * Малює штучний кришталик
     */
    drawArtificialLens(opticalPoints, ns) {
        const { eyeCenterX, eyeCenterY } = this.anatomy.config;
        
        const lensGroup = document.createElementNS(ns, 'g');
        lensGroup.setAttribute('id', 'artificial-lens');
        
        // Штучний кришталик (прозорий, без помутніння)
        const lens = document.createElementNS(ns, 'ellipse');
        lens.setAttribute('cx', eyeCenterX);
        lens.setAttribute('cy', eyeCenterY - 15);
        lens.setAttribute('rx', 8);
        lens.setAttribute('ry', 6);
        lens.setAttribute('fill', 'rgba(255, 255, 255, 0.9)');
        lens.setAttribute('stroke', '#4a90e2');
        lens.setAttribute('stroke-width', '2');
        lens.setAttribute('stroke-dasharray', '3,3');
        lensGroup.appendChild(lens);
        
        if (!this.anatomy.groups.correction) {
            const correctionGroup = document.createElementNS(ns, 'g');
            correctionGroup.setAttribute('id', 'correction-group');
            this.anatomy.svg.appendChild(correctionGroup);
            this.anatomy.groups.correction = correctionGroup;
        }
        
        this.anatomy.groups.correction.appendChild(lensGroup);
    }
    
    /**
     * Отримує опис патології
     */
    getPathologyDescription() {
        const descriptions = {
            normal: {
                title: 'Нормальне око',
                description: 'Око має нормальну довжину (24мм) та форму. Світло фокусується точно на сітківці.'
            },
            myopia: {
                title: 'Короткозорість (Міопія)',
                description: 'Очне яблуко подовжене (26мм). Фокус знаходиться перед сітківкою. Далекі об\'єкти розмиті.'
            },
            hyperopia: {
                title: 'Далекозорість (Гіперметропія)',
                description: 'Очне яблуко вкорочене (22мм). Фокус знаходиться за сітківкою. Близькі об\'єкти розмиті.'
            },
            astigmatism: {
                title: 'Астигматизм',
                description: 'Нерівна кривизна рогівки або кришталика. Світло фокусується в кількох точках. Зображення спотворене.'
            },
            cataract: {
                title: 'Катаракта',
                description: 'Помутніння кришталика. Світло розсіюється, зображення нечітке та тьмяне.'
            }
        };
        
        return descriptions[this.currentPathology] || descriptions.normal;
    }
}

